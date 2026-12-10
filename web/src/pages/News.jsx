import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchNews } from '../redux/slices/newsSlice'
import { useLanguage } from '../context/LanguageContext'
import { API_BASE } from '../utils/apiBase'

const resolveNewsImage = (article) => {
  const url = article?.imageUrl || article?.coverImage || article?.image
  if (!url || typeof url !== 'string') return '/images/mentoring-session.jpg'
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/images/')) return url
  if (url.startsWith('/uploads/')) return `${API_BASE}${url}`
  return `${API_BASE}/uploads/news/${url}`
}

const getNewsFields = (article) => {
  const idOrSlug = article.slug || article._id || article.id
  const category =
    (Array.isArray(article.categories) && article.categories[0]) ||
    (typeof article.category === 'string' ? article.category : article.category?.name) ||
    'Insights'
  const description = (article.summary || article.excerpt || article.description || '')
    .replace(/<[^>]*>?/gm, '')
    .trim()
  const rawDate = article.publishedAt || article.createdAt
  const date = rawDate
    ? new Date(rawDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : ''
  const views = article.stats?.views ?? article.views ?? 0
  const likes = article.stats?.likes ?? article.likes ?? 0
  return {
    idOrSlug,
    image: resolveNewsImage(article),
    category,
    title: article.title,
    description,
    date,
    views,
    likes
  }
}

const NewsCard = ({ article: rawArticle, variant = 'standard' }) => {
  const cardRef = useRef(null)
  const article = getNewsFields(rawArticle)

  if (variant === 'featured-main') {
    return (
      <Link
        to={`/news/${article.idOrSlug}`}
        ref={cardRef}
        className="news-reveal col-span-1 lg:col-span-8 group cursor-pointer block relative h-[400px] md:h-[480px] overflow-hidden rounded-3xl border border-[#0B315B]/15 shadow-sm hover:shadow-xl hover:border-[#D6A63D] transition-all"
      >
        <div className="absolute inset-0 z-0">
          <img
            src={article.image}
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B315B] via-[#0B315B]/65 to-transparent opacity-95" />
        </div>

        <div className="relative z-10 h-full p-6 md:p-10 flex flex-col justify-end">
          <span className="text-[11px] font-bold text-[#0B315B] bg-[#D6A63D] tracking-wider uppercase mb-3 px-3 py-1 rounded-full w-fit shadow-sm">
            {article.category}
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold leading-tight text-white transition-colors group-hover:text-[#D6A63D] mb-3 max-w-3xl">
            {article.title}
          </h2>
          <p className="text-xs md:text-sm leading-relaxed text-white/85 max-w-2xl font-normal line-clamp-2 mb-4">
            {article.description}
          </p>
          <div className="flex items-center gap-6 pt-4 border-t border-white/20 text-xs text-white/80 font-medium">
            {article.date && <span>{article.date}</span>}
            <span>{article.views} Views</span>
            <span className="ml-auto font-bold text-[#D6A63D]">Read Article →</span>
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 'featured-side') {
    return (
      <Link
        to={`/news/${article.idOrSlug}`}
        ref={cardRef}
        className="news-reveal col-span-1 lg:col-span-4 group cursor-pointer flex flex-col justify-between bg-white border border-[#0B315B]/10 hover:border-[#D6A63D] p-6 rounded-3xl shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
      >
        <div>
          <div className="relative aspect-[16/10] overflow-hidden bg-[#EBF1F8] rounded-2xl border border-[#0B315B]/10 mb-5">
            <img
              src={article.image}
              alt={article.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="text-[10px] font-bold text-[#14559A] bg-[#EEF4FC] border border-[#14559A]/15 tracking-wider uppercase px-3 py-1 rounded-full w-fit">
              {article.category}
            </span>
            <h2 className="text-lg md:text-xl leading-snug text-[#0B315B] font-bold transition-colors group-hover:text-[#14559A] line-clamp-2">
              {article.title}
            </h2>
            {article.description && (
              <p className="text-xs text-[#344054] leading-relaxed line-clamp-2">
                {article.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 text-xs text-[#344054] font-medium">
          <span>{article.date}</span>
          <span className="font-bold text-[#0B315B] group-hover:text-[#14559A]">Read →</span>
        </div>
      </Link>
    )
  }

  return (
    <Link
      to={`/news/${article.idOrSlug}`}
      ref={cardRef}
      className="news-reveal col-span-1 md:col-span-6 lg:col-span-4 group cursor-pointer flex flex-col justify-between bg-white border border-[#0B315B]/10 hover:border-[#D6A63D] p-5 rounded-3xl shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <div>
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#EBF1F8] border border-[#0B315B]/10 mb-4">
          <img
            src={article.image}
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="text-[10px] font-bold text-[#14559A] bg-[#EEF4FC] border border-[#14559A]/15 tracking-wider uppercase px-3 py-1 rounded-full w-fit">
            {article.category}
          </span>
          <h3 className="text-base md:text-lg leading-snug text-[#0B315B] font-bold transition-colors group-hover:text-[#14559A] line-clamp-2">
            {article.title}
          </h3>
          <p className="text-xs leading-relaxed text-[#344054] font-normal line-clamp-2">
            {article.description}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-4 text-xs text-[#344054]">
        <span>{article.date}</span>
        <span className="font-bold text-[#0B315B] group-hover:text-[#14559A]">Read Article →</span>
      </div>
    </Link>
  )
}

const News = () => {
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const containerRef = useRef(null)
  const observerTarget = useRef(null)
  const [search, setSearch] = useState('')
  const { newsList, loading, currentPage, totalPages } = useSelector((state) => state.news)

  useEffect(() => {
    dispatch(fetchNews({ page: 1, search }))
  }, [dispatch, search])

  // Split news into Featured vs Standard Grid
  const featuredMain = newsList[0]
  const featuredSide = newsList[1]
  const gridArticles = newsList.slice(2)

  useEffect(() => {
    if (!loading && newsList.length > 0) {
      const ctx = gsap.context(() => {
        gsap.fromTo('.news-reveal', 
          { opacity: 0, y: 30 },
          { 
            opacity: 1, 
            y: 0, 
            stagger: 0.08, 
            duration: 0.6, 
            ease: 'power2.out' 
          }
        )
      }, containerRef)
      return () => ctx.revert()
    }
  }, [loading, newsList])

  // Infinite Scroll Handler
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && currentPage < totalPages && !loading) {
          dispatch(fetchNews({ page: currentPage + 1, search }))
        }
      },
      { threshold: 0.5 }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => observer.disconnect()
  }, [dispatch, currentPage, totalPages, loading, search])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div ref={containerRef} className="min-h-screen bg-[#F3F6FB] pb-24 overflow-x-hidden">
      {/* News Header */}
      <section className="bg-[#0B315B] text-white border-b border-[#0B315B]/20 pt-36 sm:pt-40 pb-10 sm:pb-12 mb-10">
        <div className="max-w-7xl mx-auto px-4 md:px-12 lg:px-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Blogs, Insights &amp; Reflections
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Practical perspectives on leadership, youth development, academic clarity, and civic awareness by Dr. Jai Prakash Arya.
            </p>
          </div>

          {/* Search */}
          <div className="w-full md:w-[380px] group relative">
            <input
              type="text"
              placeholder={t('searchNewsPlaceholder') || 'Search blogs & articles...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-white/20 rounded-xl py-2.5 px-4 pr-10 text-xs text-[#0B315B] focus:outline-none focus:ring-2 focus:ring-[#D6A63D]/50 shadow-sm transition-all duration-200 placeholder:text-slate-400"
            />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-[#0B315B] transition-colors">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
            </svg>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-12 lg:px-20 space-y-10">

        {/* Featured Section */}
        {featuredMain && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <NewsCard article={featuredMain} variant="featured-main" />
              {featuredSide && <NewsCard article={featuredSide} variant="featured-side" />}
          </div>
        )}

        {loading && newsList.length === 0 && (
          <div className="py-20 flex justify-center">
             <div className="w-8 h-8 border-3 border-blue-100 border-t-accent rounded-full animate-spin" />
          </div>
        )}

        {!loading && newsList.length === 0 ? (
          <div className="bg-white border border-[#0B315B]/10 rounded-3xl p-10 sm:p-14 text-center max-w-2xl mx-auto shadow-xs space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EEF4FC] border border-[#14559A]/15 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
                <path d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 004 21.5v-16z" className="stroke-[#0B315B]" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M8 7.5h8M8 11.5h6" className="stroke-[#D6A63D]" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-black text-[#0B315B]">
                {search.trim() ? 'No Matching Articles Found' : 'No Blogs Published Yet'}
              </h2>
              <p className="text-sm text-[#344054] max-w-md mx-auto leading-relaxed">
                {search.trim()
                  ? `No articles matched "${search.trim()}". Try clearing your search or exploring our learning programs.`
                  : 'New articles, mentoring reflections, and leadership insights from Dr. Jai Prakash Arya will appear here soon.'}
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {search.trim() && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="px-6 py-2.5 rounded-full bg-[#F3F6FB] border border-[#0B315B]/20 text-xs font-bold text-[#0B315B] hover:bg-[#0B315B] hover:text-white transition-colors cursor-pointer"
                >
                  Clear Search
                </button>
              )}
              <Link
                to="/courses"
                className="px-6 py-2.5 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white text-xs font-bold transition-colors"
              >
                Explore Learning Programs →
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Supporting Grid */}
            <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-6">
                {gridArticles.map((article) => (
                  <NewsCard key={article._id || article.slug || article.id} article={article} />
                ))}
            </div>

            {/* Scroll Sentinel */}
            <div ref={observerTarget} className="py-10 flex flex-col items-center justify-center gap-3 border-t border-slate-200/80">
                {loading ? (
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-6 h-6 border-2 border-[#14559A] border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : currentPage < totalPages ? (
                    <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Scroll for more articles</span>
                ) : (
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">You&apos;ve reached the end of the articles</span>
                )}
            </div>
          </>
        )}

      </div>
    </div>
  )
}

export default News
