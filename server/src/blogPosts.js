import { query } from './db.js'
import { isValidSlug } from './blogRules.js'

// The only copy of the public-post rule: API, page tags, sitemap and chatbot
// index all call these helpers, so a draft cannot leak through a second copy.
export function visibleWhere(alias = '') {
  const a = alias ? `${alias}.` : ''
  return `${a}published = true and ${a}published_at <= now()`
}

const ADMIN_COLUMNS = 'id, title, slug, excerpt, body_md, cover_image, published, published_at, created_at, updated_at'
// Computed in SQL against the same clock the visibility rule uses, so the admin
// list never disagrees with what the public site shows.
const STATUS = `case when ${visibleWhere()} then 'published' when published then 'scheduled' else 'draft' end as status`

export async function listVisiblePosts() {
  const { rows } = await query(
    `select id, slug, title, excerpt, cover_image, published_at, updated_at
     from blog_posts
     where ${visibleWhere()}
     order by published_at desc, id desc`,
  )
  return rows
}

export async function findVisiblePostBySlug(slug) {
  // An invalid slug can never match a row; skip the query so junk URLs cost
  // nothing and never reach SQL.
  if (!isValidSlug(slug)) return null
  const { rows } = await query(
    `select id, slug, title, excerpt, body_md, cover_image, published_at
     from blog_posts
     where slug = $1 and ${visibleWhere()}`,
    [slug],
  )
  return rows[0] || null
}

export async function listVisiblePostsForIndex() {
  const { rows } = await query(
    `select id, slug, title, excerpt, body_md
     from blog_posts
     where ${visibleWhere()}
     order by id asc`,
  )
  return rows
}

// True when a visible post has no chunks or chunks remain for a hidden or gone
// post. A scheduled post going live fires no write, so the watcher polls this.
export async function hasBlogIndexDrift() {
  const { rows } = await query(
    `select
       exists (
         select 1 from blog_posts as bp
         where ${visibleWhere('bp')}
           and not exists (select 1 from portfolio_chunks as pc
             where pc.source_table = 'blog_posts' and split_part(pc.source_id, ':', 1) = bp.id::text)
       )
       or exists (
         select 1 from portfolio_chunks as pc
         where pc.source_table = 'blog_posts'
           and not exists (select 1 from blog_posts as bp
             where bp.id::text = split_part(pc.source_id, ':', 1) and ${visibleWhere('bp')})
       ) as drift`,
  )
  return rows[0]?.drift === true
}

// Admin helpers below carry no visibility filter on purpose: the admin needs
// drafts and scheduled posts. They are only reachable behind requireAuth.

export async function listAllPosts() {
  const { rows } = await query(
    `select ${ADMIN_COLUMNS}, ${STATUS}
     from blog_posts
     order by updated_at desc, id desc`,
  )
  return rows
}

export async function getPostById(id) {
  const { rows } = await query(
    `select ${ADMIN_COLUMNS}, ${STATUS} from blog_posts where id = $1`,
    [id],
  )
  return rows[0] || null
}

// Publishing with no date means "now", stamped by the DB clock so it matches
// the visibility check exactly.
export async function insertPost(v) {
  const { rows } = await query(
    `insert into blog_posts (title, slug, excerpt, body_md, cover_image, published, published_at)
     values ($1, $2, $3, $4, $5, $6::boolean,
       case when $6::boolean and $7::timestamptz is null then now() else $7::timestamptz end)
     returning ${ADMIN_COLUMNS}, ${STATUS}`,
    [v.title, v.slug, v.excerpt, v.body_md, v.cover_image, v.published, v.published_at],
  )
  return rows[0]
}

// Full replace, except a draft saved with no date keeps the stored published_at,
// so unpublishing does not erase when the post first went live.
export async function updatePost(id, v) {
  const { rows } = await query(
    `update blog_posts
     set title = $1, slug = $2, excerpt = $3, body_md = $4, cover_image = $5,
         published = $6::boolean,
         published_at = case
           when $7::timestamptz is not null then $7::timestamptz
           when $6::boolean then now()
           else published_at
         end,
         updated_at = now()
     where id = $8
     returning ${ADMIN_COLUMNS}, ${STATUS}`,
    [v.title, v.slug, v.excerpt, v.body_md, v.cover_image, v.published, v.published_at, id],
  )
  return rows[0] || null
}

export async function deletePost(id) {
  const { rowCount } = await query('delete from blog_posts where id = $1', [id])
  return rowCount > 0
}
