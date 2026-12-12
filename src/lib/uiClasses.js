// Class strings shared by the footer and the blog pages (DESIGN.md 5b). The
// ring is solid cyan, not /50: a half-opacity ring on the light page falls
// under 3:1. Hover adds an underline so it never relies on color alone.
export const FOCUS =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-primary'

const TEXT_LINK_BASE =
  'inline-flex items-center gap-2 min-h-11 font-mono hover:text-accent-cyan hover:underline underline-offset-4 decoration-1 transition-colors rounded ' + FOCUS

// Size lives in the variants, not the base: a size class stacked on top of
// another one would be decided by stylesheet order (text-sm beats text-xs).
export const TEXT_LINK = TEXT_LINK_BASE + ' text-sm text-gray-400'
export const TEXT_LINK_XS = TEXT_LINK_BASE + ' text-xs text-gray-400'
// The current-page state swaps the gray for cyan instead of stacking both
// color classes, so the result never depends on stylesheet order.
export const TEXT_LINK_CURRENT = TEXT_LINK_BASE + ' text-sm text-accent-cyan'

export { OUTLINE } from '../components/CtaButtons'
