import React, { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchNewsBySlug } from '../redux/slices/newsSlice'
import { gsap } from 'gsap'
import { useLanguage } from '../context/LanguageContext'
import DashboardHeader from '../components/dashboard/DashboardHeader'

const NewsDetail = () => {
  const { id: slug } = useParams()
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { currentNews: articleData, loading } = useSelector((state) => state.news)
  const containerRef = useRef(null)
  const [comment, setComment] = useState('')
  const [comments, setComments] = useState([])

  const handlePostComment = () => {
    if (!comment.trim()) return
    
    const newComment = {
      id: Date.now(),
      text: comment,
      author: "Community Member",
      date: "Just now"
    }
    
    setComments([newComment, ...comments])
    setComment('')
  }

  useEffect(() => {
    if (slug) {
      dispatch(fetchNewsBySlug(slug))
    }
  }, [dispatch, slug])

  // Scroll to top on data load
  useEffect(() => {
    window.scrollTo(0, 0)
    
    if (articleData) {
      const ctx = gsap.context(() => {
        gsap.fromTo('.detail-reveal', 
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out', stagger: 0.08 }
        )
      }, containerRef)

      return () => ctx.revert()
    }
  }, [articleData])

  if (loading && !articleData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-accent/20 border-t-accent rounded-full animate-spin" />
      </div>
    )
  }

  if (!articleData) return null

  // Map API data
  const article = {
    category: articleData.categories?.[0]?.toUpperCase() || "BLOG",
    title: articleData.title,
    date: new Date(articleData.publishedAt || articleData.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    time: new Date(articleData.publishedAt || articleData.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    views: articleData.stats?.views >= 1000 ? (articleData.stats.views / 1000).toFixed(1) + 'K' : articleData.stats?.views || '0',
    commentsCount: articleData.comments?.length || 0,
    image: (() => {
        const url = articleData.imageUrl || articleData.coverImage || articleData.image;
        if (!url) return '/news_placeholder.png';
        const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
        const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
        return encodeURI(url.startsWith('http') ? url : `${baseUrl}/uploads/news/${url}`);
    })(),
    intro: articleData.summary?.replace(/<[^>]*>?/gm, '')?.replace('[&hellip;]', '...'),
    content: articleData.content
  }

  const shareButtons = [
    { label: 'Facebook', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg> },
    { label: 'Twitter', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg> },
    { label: 'LinkedIn', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg> },
    { label: 'Copy Link', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg> }
  ]

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 pb-20">
      <DashboardHeader />

      <main className="pt-28 pb-16 px-4 md:px-8 max-w-4xl mx-auto space-y-8">
        {/* Back Link */}
        <div>
          <Link 
            to="/news"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-accent transition-colors detail-reveal"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            <span>{t('backToNews') || 'Back to Blogs'}</span>
          </Link>
        </div>

        {/* Header Section */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm space-y-4 detail-reveal">
            <span className="px-3 py-1 bg-blue-50 border border-blue-200/80 text-accent text-xs font-bold tracking-wider uppercase rounded-lg inline-block">
                {article.category}
            </span>

            <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {article.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
                <div className="flex items-center gap-4">
                    <span>{article.date}</span>
                    <span>•</span>
                    <span>{article.time}</span>
                    <span>•</span>
                    <span>{article.views} Views</span>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-semibold uppercase mr-1">Share:</span>
                    {shareButtons.map((btn) => (
                        <button key={btn.label} className="w-8 h-8 rounded-lg flex items-center justify-center border border-slate-200 bg-slate-50 text-slate-600 hover:text-accent hover:border-accent transition-all">
                            {btn.icon}
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Hero Image */}
        <div className="detail-reveal w-full aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm bg-slate-100">
            <img 
                src={article.image} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" 
                alt={article.title}
            />
        </div>

        {/* Content Section */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm space-y-6 detail-reveal">
            {article.intro && (
                <div className="bg-blue-50/70 border-l-4 border-accent p-6 rounded-r-xl">
                    <p className="text-sm md:text-base font-semibold text-slate-800 leading-relaxed">
                        {article.intro}
                    </p>
                </div>
            )}

            <div 
                className="text-sm md:text-base text-slate-700 leading-relaxed space-y-4 news-content-html"
                dangerouslySetInnerHTML={{ __html: article.content }}
            />
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm space-y-6 detail-reveal">
            <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">
                Comments ({comments.length})
            </h3>

            {/* Comments Thread */}
            <div className="space-y-4">
                {comments.map((c) => (
                    <div key={c.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-900">{c.author}</span>
                            <span className="text-slate-400">{c.date}</span>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {c.text}
                        </p>
                    </div>
                ))}
                {comments.length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-400 font-medium">
                        No comments yet. Share your thoughts below.
                    </div>
                )}
            </div>

            {/* Comment Input */}
            <div className="space-y-3 pt-2">
                <textarea 
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your thoughts on this article..."
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs md:text-sm text-slate-900 placeholder:text-slate-400 min-h-[100px] focus:border-accent outline-none transition-all resize-none"
                />
                <div className="flex justify-end">
                    <button 
                        onClick={handlePostComment}
                        disabled={!comment.trim()}
                        className="px-6 py-2.5 bg-accent hover:bg-accent/90 text-white text-xs font-bold uppercase tracking-wider rounded-xl disabled:opacity-50 transition-all shadow-sm"
                    >
                        Post Comment
                    </button>
                </div>
            </div>
        </div>
      </main>
    </div>
  )
}

export default NewsDetail
