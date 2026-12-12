import 'dotenv/config'
import express from 'express'
import 'express-async-errors' // route async errors reach the error handler instead of crashing the process
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { MulterError } from 'multer'
import { authRouter } from './auth.js'
import { crudRouter } from './crud.js'
import { personalRouter } from './personal.js'
import { portfolioRouter } from './portfolio.js'
import { chatbotRouter, chatbotAdminRouter } from './chatbot.js'
import { githubRouter } from './github.js'
import { settingsRouter } from './settings.js'
import { RL_HEADERS } from './groq.js'
import { chatRouter } from './chat.js'
import { englishScenariosRouter } from './englishScenarios.js'
import { leadRouter } from './lead.js'
import { fitcheckRouter } from './fitcheck.js'
import { analyticsRouter } from './analytics.js'
import { leadsAdminRouter } from './leadsAdmin.js'
import { promptVersionsRouter } from './promptVersions.js'
import { promptPreviewRouter } from './promptPreview.js'
import { reindexRouter } from './reindex.js'
import { cvNotifyRouter } from './cvnotify.js'
import { cvAdminRouter, cvAdminFileRouter, cvDownloadRouter } from './cv.js'
import { uploadRouter, UPLOAD_DIR } from './upload.js'
import { RESOURCES } from './resources.js'
import { blogPublicRouter, blogAdminRouter } from './blog.js'
import { blogPagesRouter } from './blogPages.js'
import { startBlogIndexWatch } from './blogIndexWatch.js'
import { embed } from './embed.js'

const app = express()
app.set('trust proxy', 1) // behind nginx

const allowed = (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)
app.use(cors({
  origin: (origin, cb) => {
    // Allow same-origin / curl (no Origin) and any whitelisted site.
    if (!origin || allowed.includes(origin)) return cb(null, true)
    cb(new Error(`Origin not allowed: ${origin}`))
  },
  exposedHeaders: RL_HEADERS, // let the chatbot read Groq rate-limit headers cross-origin
}))
app.use(express.json({ limit: '1mb' }))

// Rate limits (behind nginx; trust proxy is set so the real client IP is used).
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 15, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many login attempts, try again later.' } })
const chatLimiter = rateLimit({ windowMs: 5 * 60 * 1000, max: 40, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests, please slow down.' } })
// Light per-IP cap on lead writes (P3-2, decision G). A human engages a CTA a
// handful of times at most; the dedicated leadLimiter + honeypot land in P3-3.
const leadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests, please slow down.' } })
// Admin playground (PK-1): auth-gated already, but each preview is a Groq call,
// so cap it to stop a stuck UI (or a leaked token) from draining the quota.
const previewLimiter = rateLimit({ windowMs: 5 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests, please slow down.' } })
// CV management (PK-18). The upload is auth-gated, but still capped so a leaked
// token can't churn the disk; the public download log is a cheap write a visitor
// fires a couple of times per visit, so a looser cap is enough to bound abuse.
const cvUploadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests, please slow down.' } })
const cvDownloadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests, please slow down.' } })
// Public blog reads (blog plan Q5). Cheap queries, but unauthenticated, so a
// per-IP cap stops a scraper from hammering the DB.
const blogLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests, please slow down.' } })
// The server-rendered blog pages and sitemap each run a query too. A reader
// browsing posts stays far under 120 per 15 minutes; the reply is plain text
// because these routes answer browsers and crawlers, not the API client.
const pageLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false, message: 'Too many requests, please slow down.' })
app.use('/api/auth/login', loginLimiter)   // brute-force protection
app.use('/api/auth/forgot', loginLimiter)  // don't let forgot-password be spammed
app.use('/api/chat', chatLimiter)          // protect the Groq quota from abuse
app.use('/api/lead', leadLimiter)          // light abuse cap on lead submits
app.use('/api/fitcheck', leadLimiter)      // reuse the lead cap for the JD fit-check (P3-5)
app.use('/api/admin/prompt-preview', previewLimiter) // cap playground Groq calls
app.use('/api/admin/cv', cvUploadLimiter)  // cap CV uploads even behind auth
app.use('/api/cv-download', cvDownloadLimiter) // bound the public CV log
app.use('/api/blog', blogLimiter)          // public blog list and post reads

// Uploaded images (served directly; nginx can also serve this path).
// nosniff stops a browser from re-interpreting a stored file as HTML/JS, so a
// file that slips past the upload filter can't execute on this origin.
app.use('/uploads', express.static(UPLOAD_DIR, {
  maxAge: '30d',
  setHeaders: (res, filePath) => {
    res.set('X-Content-Type-Options', 'nosniff')
    // The managed CV (PK-18) is served inline so "View CV" opens in the browser's
    // PDF viewer; the filename makes a browser-initiated save land as a readable
    // name rather than a UUID. Images keep their default (no disposition).
    if (filePath.toLowerCase().endsWith('.pdf')) {
      res.set('Content-Disposition', 'inline; filename="Curriculum Vitae - Alief Akbar.pdf"')
    }
  },
}))

app.get('/health', (_req, res) => res.json({ ok: true }))

app.use('/api/auth', authRouter)
app.use('/api/portfolio', portfolioRouter)
app.use('/api/personal', personalRouter)
app.use('/api/chatbot', chatbotRouter)
app.use('/api/github', githubRouter)
app.use('/api/settings', settingsRouter)
app.use('/api/chat', chatRouter)
app.use('/api/english-scenarios', englishScenariosRouter)
app.use('/api/lead', leadRouter)
app.use('/api/fitcheck', fitcheckRouter)
app.use('/api/admin/chatbot', chatbotAdminRouter) // full row (incl. contact_email) for the settings form
app.use('/api/admin/analytics', analyticsRouter)
app.use('/api/admin/leads', leadsAdminRouter)
app.use('/api/admin/prompt-versions', promptVersionsRouter)
app.use('/api/admin/prompt-preview', promptPreviewRouter)
app.use('/api/admin/reindex', reindexRouter)
app.use('/api/cv-notify', cvNotifyRouter)
app.use('/api/admin/cv/file', cvAdminFileRouter) // authed inline stream for the admin preview (PK-25)
app.use('/api/admin/cv', cvAdminRouter)
app.use('/api/cv-download', cvDownloadRouter)
app.use('/api/upload', uploadRouter)
// Blog has its own router instead of RESOURCES: crudRouter's public GET returns
// every row, which would leak drafts.
app.use('/api/blog', blogPublicRouter)
app.use('/api/admin/blog', blogAdminRouter)
app.use(['/blog', '/sitemap.xml'], pageLimiter)
app.use(blogPagesRouter) // /blog, /blog/:slug and /sitemap.xml HTML/XML, routed here by nginx
for (const [name, cfg] of Object.entries(RESOURCES)) {
  app.use(`/api/${name}`, crudRouter(cfg))
}

// JSON error handler (multer + thrown errors land here). Known client errors
// (400) keep their message; unexpected errors return a generic 500 and the
// detail is logged server-side only, so DB/internal errors never leak.
app.use((err, _req, res, _next) => {
  console.error('[api]', err.stack || err.message)
  // Multer rejections (e.g. file too large) are the caller's fault, not ours.
  // Its messages ("File too large", etc.) are safe to surface; no internals leak.
  if (err instanceof MulterError) return res.status(400).json({ error: err.message })
  const isClientError = /not allowed|only image|only a pdf|no file/i.test(err.message || '')
  if (isClientError) return res.status(400).json({ error: err.message })
  res.status(500).json({ error: 'Server error' })
})

// Optional embedding warm-up (P2-3, decision D). Off by default to keep idle RAM
// low; set EMBED_WARM_ON_BOOT=1 to pay the one-time model load at boot so the
// first portfolio visitor doesn't eat it. Fire-and-forget: a failure here must
// not stop the server (retrieval stays lazy and fails open per chat.js).
if (/^(1|true)$/i.test(process.env.EMBED_WARM_ON_BOOT || '')) {
  embed('warm', 'query')
    .then(() => console.log('[embed] model warmed on boot'))
    .catch((err) => console.error('[embed] warm-on-boot failed:', err.message))
}

const port = process.env.PORT || 4000
app.listen(port, '127.0.0.1', () => console.log(`Alyx API listening on :${port}`))
startBlogIndexWatch()
