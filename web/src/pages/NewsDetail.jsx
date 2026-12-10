import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchNewsBySlug, fetchNewsDetail } from '../redux/slices/newsSlice'
import sanitizeDisplay from '../utils/textSanitize'
import { API_BASE } from '../utils/apiBase'

const stripHtml = (val) => {
  if (!val) return ''
  return String(val).replace(/<[^>]*>/g, '').replace(/&nbsp;|\u00A0/g, ' ').trim()
}

const resolveImage = (articleData) => {
  const url = articleData?.imageUrl || articleData?.coverImage || articleData?.image
  if (!url || typeof url !== 'string') return '/images/mentoring-session.jpg'
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/images/')) return url
  if (url.startsWith('/uploads/')) return `${API_BASE}${url}`
  return encodeURI(`${API_BASE}/uploads/news/${url}`)
}

const renderArticleContent = (rawContent) => {
  if (!rawContent) return null

  let parsed = rawContent
  if (typeof rawContent === 'string') {
    const trimmed = rawContent.trim()
    if (trimmed.startsWith('{') && trimmed.includes('"blocks"')) {
      try {
        parsed = JSON.parse(trimmed)
      } catch {
        parsed = rawContent
      }
    }
  }

  // EditorJS object { blocks: [...] }
  if (parsed && typeof parsed === 'object' && Array.isArray(parsed.blocks)) {
    if (parsed.blocks.length === 0) return null
    return (
      <div className="space-y-5">
        {parsed.blocks.map((block, idx) => {
          if (!block || typeof block !== 'object') return null

          if (block.type === 'header') {
            const text = stripHtml(block.data?.text)
            if (!text) return null
            return (
              <h2 key={idx} className="text-xl sm:text-2xl font-extrabold text-[#0B315B] pt-3 leading-snug">
                {sanitizeDisplay(text)}
              </h2>
            )
          }

          if (block.type === 'list' && Array.isArray(block.data?.items)) {
            const isOrdered = block.data?.style === 'ordered'
            return (
              <ul key={idx} className="space-y-2.5 pl-1">
                {block.data.items.map((item, i) => {
                  const itemText = typeof item === 'string' ? item : item?.content || item?.text || ''
                  const clean = stripHtml(itemText)
                  if (!clean) return null
                  return (
                    <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-[#344054] leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-[#EEF4FC] text-[#14559A] font-bold text-[11px] flex items-center justify-center shrink-0 mt-1">
                        {isOrdered ? i + 1 : '•'}
                      </span>
                      <span>{sanitizeDisplay(clean)}</span>
                    </li>
                  )
                })}
              </ul>
            )
          }

          if (block.type === 'quote') {
            const text = stripHtml(block.data?.text)
            if (!text) return null
            return (
              <blockquote key={idx} className="border-l-4 border-[#D6A63D] bg-[#FDF7E7]/60 px-5 py-4 rounded-r-2xl text-sm sm:text-base italic text-[#0B315B]">
                {sanitizeDisplay(text)}
              </blockquote>
            )
          }

          if (block.type === 'delimiter') {
            return <hr key={idx} className="border-[#0B315B]/10 my-4" />
          }

          const text = stripHtml(block.data?.text)
          if (!text) return null
          return (
            <p key={idx} className="text-sm sm:text-base text-[#344054] leading-relaxed">
              {sanitizeDisplay(text)}
            </p>
          )
        })}
      </div>
    )
  }

  // HTML or plain string fallback
  if (typeof parsed === 'string') {
    if (/<[a-z][\s\S]*>/i.test(parsed)) {
      return (
        <div
          className="text-sm sm:text-base text-[#344054] leading-relaxed space-y-4 news-content-html"
          dangerouslySetInnerHTML={{ __html: parsed }}
        />
      )
    }
    return (
      <p className="text-sm sm:text-base text-[#344054] leading-relaxed whitespace-pre-line">
        {sanitizeDisplay(parsed)}
      </p>
    )
  }

  return null
}

const NewsDetail = () => {
  const { id: slug } = useParams()
  const dispatch = useDispatch()
  const { currentNews: articleData, loading } = useSelector((state) => state.news)
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    if (!slug) return
    if (/^[a-f\d]{24}$/i.test(slug)) {
      dispatch(fetchNewsDetail(slug))
    } else {
      dispatch(fetchNewsBySlug(slug))
    }
  }, [dispatch, slug])

  const handlePostComment = () => {
    if (!comment.trim()) return
    setComments((prev) => [
      {
        id: Date.now(),
        text: comment.trim(),
        author: 'Community Reader',
        date: 'Just now'
      },
      ...prev
    ])
    setComment('')
  }

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
    }
  }

  if (loading && !articleData) {
    return (
      <div className="min-h-screen bg-[#F3F6FB] pt-36 pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-44 bg-[#0B315B]/20 rounded-3xl" />
          <div className="aspect-[16/9] bg-slate-200 rounded-3xl" />
          <div className="h-64 bg-white rounded-3xl" />
        </div>
      </div>
    )
  }

  if (!articleData) {
    return (
      <div className="min-h-screen bg-[#F3F6FB] pt-36 pb-24 px-4 sm:px-6 font-inter">
        <div className="max-w-xl mx-auto bg-white border border-[#0B315B]/10 rounded-3xl p-10 text-center space-y-4 shadow-xs">
          <h1 className="text-2xl font-extrabold text-[#0B315B]">Article Not Found</h1>
          <p className="text-sm text-[#344054]">The requested blog article could not be loaded.</p>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white text-xs font-bold transition-colors"
          >
            ← Back to Blogs
          </Link>
        </div>
      </div>
    )
  }

  const category =
    (Array.isArray(articleData.categories) && articleData.categories[0]) ||
    (typeof articleData.category === 'string' ? articleData.category : articleData.category?.name) ||
    'Article'

  const authorName =
    (typeof articleData.author === 'string' ? articleData.author : articleData.author?.name || articleData.author?.fullName) ||
    'Dr. Jai Prakash Arya'

  const publishedDate = new Date(articleData.publishedAt || articleData.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  const views = articleData.stats?.views ?? articleData.views ?? 0
  const imageUrl = resolveImage(articleData)
  const introText = stripHtml(articleData.summary || articleData.excerpt || '').replace('[&hellip;]', '...')

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#344054] pb-24 font-inter selection:bg-[#0B315B] selection:text-white">
      {/* Header Banner */}
      <section className="bg-[#0B315B] text-white border-b border-[#0B315B]/20 pt-36 sm:pt-40 pb-10 sm:pb-12 mb-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/news"
              className="inline-flex items-center gap-2 text-xs font-bold text-white/80 hover:text-[#D6A63D] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Back to Blogs</span>
            </Link>

            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#D6A63D] text-[#0B315B]">
              {sanitizeDisplay(category)}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-snug">
            {sanitizeDisplay(articleData.title)}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/15 text-xs text-white/80 font-medium">
            <div className="flex flex-wrap items-center gap-3">
              <span>By <strong className="text-white">{sanitizeDisplay(authorName)}</strong></span>
              <span>•</span>
              <span>{publishedDate}</span>
              <span>•</span>
              <span>{views} Views</span>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition-colors cursor-pointer"
            >
              <span>{copied ? 'Link Copied ✓' : 'Share Link'}</span>
            </button>
          </div>
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 space-y-8">
        {/* Hero Image */}
        <div className="w-full aspect-[16/9] overflow-hidden rounded-3xl border border-[#0B315B]/10 shadow-sm bg-[#EBF1F8]">
          <img
            src={imageUrl}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = '/images/mentoring-session.jpg'
            }}
            className="w-full h-full object-cover"
            alt={sanitizeDisplay(articleData.title)}
          />
        </div>

        {/* Article Body */}
        <article className="bg-white rounded-3xl border border-[#0B315B]/10 p-6 sm:p-10 shadow-xs space-y-6">
          {introText && (
            <div className="bg-[#EEF4FC] border-l-4 border-[#0B315B] p-5 sm:p-6 rounded-r-2xl">
              <p className="text-sm sm:text-base font-semibold text-[#0B315B] leading-relaxed">
                {sanitizeDisplay(introText)}
              </p>
            </div>
          )}

          {renderArticleContent(articleData.content)}
        </article>

        {/* Comments Section */}
        <section className="bg-white rounded-3xl border border-[#0B315B]/10 p-6 sm:p-10 shadow-xs space-y-6">
          <h3 className="text-lg font-extrabold text-[#0B315B]">
            Reader Reflections ({comments.length})
          </h3>

          <div className="space-y-3">
            {comments.map((c) => (
              <div key={c.id} className="p-4 bg-[#F8FAFD] rounded-2xl border border-[#0B315B]/10 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0B315B]">{c.author}</span>
                  <span className="text-slate-400">{c.date}</span>
                </div>
                <p className="text-sm text-[#344054] leading-relaxed">{c.text}</p>
              </div>
            ))}
            {comments.length === 0 && (
              <div className="text-center py-6 text-xs text-slate-400 font-medium">
                No comments yet. Share your thoughts below.
              </div>
            )}
          </div>

          <div className="space-y-3 pt-1">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts on this article..."
              className="w-full bg-[#F8FAFD] border border-[#0B315B]/15 p-4 rounded-2xl text-sm text-[#0B315B] placeholder:text-slate-400 min-h-[100px] focus:border-[#14559A] focus:bg-white outline-none transition-all resize-none"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handlePostComment}
                disabled={!comment.trim()}
                className="px-6 py-2.5 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white text-xs font-bold tracking-wide disabled:opacity-50 transition-colors cursor-pointer"
              >
                Post Comment
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default NewsDetail
