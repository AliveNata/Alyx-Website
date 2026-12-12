import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AdminApp from './admin/AdminApp.jsx'
import SiteLayout from './components/SiteLayout.jsx'
import Home from './pages/Home.jsx'
import BlogList from './pages/BlogList.jsx'
import BlogPost from './pages/BlogPost.jsx'
import { PortfolioProvider } from './lib/PortfolioContext.jsx'
import './index.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './styles/devicon-subset.css' // 23-glyph subset, not the full devicon font (scripts/subset-devicon.py)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        {/* One layout for every public page: navbar, footer and the chat stay
            mounted while the visitor moves between home and the blog. */}
        <Route element={<PortfolioProvider><SiteLayout /></PortfolioProvider>}>
          <Route index element={<Home />} />
          <Route path="blog" element={<BlogList />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          {/* Deeper paths have no slug param, so BlogPost shows its not-found view,
              matching the 404 the server sends for them. */}
          <Route path="blog/*" element={<BlogPost />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
