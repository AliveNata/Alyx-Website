// Mirrors server/src/pageMeta.js so the tags the server injects on first load
// and the ones set here on client-side navigation say the same thing.
export const TITLE_SUFFIX = ' | Alief'

// Copied from index.html, not read from the live head: a visitor who lands on
// /blog/x first gets the post's tags from the server, and reading those at
// startup would put the post title on the home page later.
export const HOME_META = {
  title: 'Alief Akbar | Portfolio',
  description: 'Alief Akbar - Data Engineer & AI Engineer Portfolio',
  ogDescription: 'Building scalable data pipelines and BI reporting, from raw ingestion and orchestration to the dashboards regional teams open every morning.',
}

export const BLOG_META = {
  title: 'Blog | Alief',
  description: 'Blog posts by Alief, Data Engineer and Business Intelligence in Jakarta.',
}

export const NOT_FOUND_META = {
  title: 'Post not found | Alief',
  description: 'There is no published post at this address.',
}

export const postTitle = (title) => `${title}${TITLE_SUFFIX}`
