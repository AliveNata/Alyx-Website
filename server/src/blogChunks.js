// Pure Markdown-to-chunks for the chatbot store (blog plan T16). No DB, since
// pageMeta.js also reuses markdownToPlain for preview descriptions.

export const MAX_CHARS = 1000
export const MAX_CHUNKS_PER_POST = 20

const FENCE_RE = /^\s*(```|~~~)/
const HEADING_RE = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/
const TABLE_RULE_RE = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/
const HR_RE = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/

const collapse = (s) => s.replace(/\s+/g, ' ').trim()

// Inline Markdown to readable text. Images keep their alt, links keep their
// label: the embedder should see words, not URLs or markup.
function inlineToText(line) {
  return line
    .replace(/<(https?:\/\/[^>\s]+)>/gi, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '$2')
    .replace(/(^|[^\w*])\*(?=\S)([^*]*?\S)\*(?!\w)/g, '$1$2')
    .replace(/(^|\W)_(?=\S)([^_]*?\S)_(?!\w)/g, '$1$2')
    .replace(/~~([\s\S]*?)~~/g, '$1')
    .replace(/\|/g, ' ')
}

// Strip block markers (quotes, list bullets) that carry no meaning as text.
function blockLineToText(line) {
  return inlineToText(
    line
      .replace(/^\s{0,3}>\s?/, '')
      .replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, ''),
  )
}

// Sections split at headings, paragraphs at blank lines. Fenced code keeps its
// text without the fences, and a `#` inside a fence is code, not a heading.
function toSections(md) {
  const sections = [[]]
  let para = []
  let inFence = false

  const flush = () => {
    const text = collapse(para.join(' '))
    if (text) sections[sections.length - 1].push(text)
    para = []
  }

  for (const line of String(md || '').replace(/\r\n?/g, '\n').split('\n')) {
    if (FENCE_RE.test(line)) {
      flush()
      inFence = !inFence
      continue
    }
    if (inFence) {
      para.push(line)
      continue
    }
    const heading = line.match(HEADING_RE)
    if (heading) {
      flush()
      if (sections[sections.length - 1].length > 0) sections.push([])
      const text = collapse(inlineToText(heading[1]))
      if (text) sections[sections.length - 1].push(text)
      continue
    }
    if (line.trim() === '' || TABLE_RULE_RE.test(line) || HR_RE.test(line)) {
      flush()
      continue
    }
    para.push(blockLineToText(line))
  }
  flush()
  return sections.filter((s) => s.length > 0)
}

export function markdownToPlain(md) {
  return collapse(toSections(md).map((s) => s.join(' ')).join(' '))
}

// Cut one over-long paragraph into pieces of at most `max` chars, preferring
// the last sentence end inside the window so a chunk rarely stops mid-thought.
function splitLong(text, max) {
  const out = []
  let rest = text
  while (rest.length > max) {
    const window = rest.slice(0, max)
    const m = window.match(/^[\s\S]*[.!?](?=\s)/)
    const cut = m && m[0].length > max / 2 ? m[0].length : max
    out.push(rest.slice(0, cut).trim())
    rest = rest.slice(cut).trim()
  }
  if (rest) out.push(rest)
  return out
}

// Greedy packing inside each section; a heading always starts a new chunk so a
// citation points at one topic of the post rather than the seam between two.
function packSections(sections, max) {
  const chunks = []
  for (const section of sections) {
    let current = ''
    for (const para of section) {
      for (const piece of para.length > max ? splitLong(para, max) : [para]) {
        if (!current) current = piece
        else if (current.length + 1 + piece.length <= max) current = `${current} ${piece}`
        else {
          chunks.push(current)
          current = piece
        }
      }
    }
    if (current) chunks.push(current)
  }
  return chunks
}

// Same join as reindex.js sentence(): drop empty parts, join with '. '.
function sentence(parts) {
  return parts.map((p) => (p == null ? '' : String(p).trim())).filter(Boolean).join('. ')
}

export function buildBlogChunks(post) {
  const title = collapse(String(post.title || ''))
  const excerpt = collapse(String(post.excerpt || ''))
  let texts = packSections(toSections(post.body_md), MAX_CHARS)
  if (texts.length === 0) texts = ['']
  if (texts.length > MAX_CHUNKS_PER_POST) {
    console.warn(`[blog-chunks] post ${post.id}: dropping ${texts.length - MAX_CHUNKS_PER_POST} chunks over the cap of ${MAX_CHUNKS_PER_POST}`)
    texts = texts.slice(0, MAX_CHUNKS_PER_POST)
  }
  return texts.map((text, i) => ({
    source_table: 'blog_posts',
    source_id: `${post.id}:${i}`,
    anchor: `/blog/${post.slug}`,
    content: i === 0
      ? sentence([`Blog post: ${title}`, excerpt, text])
      : sentence([`Blog post: ${title}`, text]),
  }))
}
