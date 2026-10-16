import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchNews } from '../redux/slices/newsSlice'
import { useLanguage } from '../context/LanguageContext'

const NewsCard = ({ article, variant = 'standard' }) => {
  const cardRef = useRef(null)

  if (variant === 'featured-main') {
    return (
      <Link 
        to={`/news/${article.id || 'featured'}`}
        ref={cardRef}
        className="news-reveal col-span-1 lg:col-span-8 group cursor-pointer block relative h-[420px] md:h-[520px] overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
      >
        <div className="absolute inset-0 z-0">
          <img 
            src={article.image} 
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent opacity-90" />
        </div>
        
        <div className="relative z-10 h-full p-6 md:p-10 flex flex-col justify-end">
          <span className="text-xs font-bold text-white bg-accent tracking-wider uppercase mb-3 px-3 py-1 rounded-full w-fit shadow-sm">
            {article.category}
          </span>
          <h2 className="text-2xl md:text-4xl font-extrabold leading-tight text-white transition-colors group-hover:text-blue-200 mb-3 max-w-3xl">
            {article.title}
          </h2>
          <p className="text-xs md:text-sm leading-relaxed text-slate-200 max-w-2xl font-normal line-clamp-2 mb-4">
            {article.description}
          </p>
          <div className="flex items-center gap-6 pt-4 border-t border-white/20 text-xs text-slate-300 font-medium">
             <span>{article.date}</span>
             <span>12.4K Views</span>
             <span>842 Likes</span>
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 'featured-side') {
    return (
      <Link 
        to={`/news/${article.id || 'featured-side'}`}
        ref={cardRef}
        className="news-reveal col-span-1 lg:col-span-4 group cursor-pointer flex flex-col justify-between bg-white border border-slate-200/80 hover:border-blue-300 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 rounded-xl border border-slate-200/60 mb-5">
          <img 
            src={article.image} 
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-bold text-accent bg-blue-50 border border-blue-200 tracking-wider uppercase px-2.5 py-0.5 rounded-full w-fit">
            {article.category}
          </span>
          <h2 className="text-lg md:text-xl leading-snug text-slate-900 font-bold transition-colors group-hover:text-accent">
            {article.title}
          </h2>
          <div className="flex items-center gap-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
            <span>{article.date}</span>
            <span className="ml-auto">5.1K Views</span>
          </div>
        </div>
      </Link>
    )
  }

  return (
      <Link 
        to={`/news/${article.id}`}
        ref={cardRef}
        className="news-reveal col-span-1 md:col-span-6 lg:col-span-4 group cursor-pointer block bg-white border border-slate-200/80 hover:border-blue-300 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
      >
        <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-100 border border-slate-200/60 mb-4">
          <img 
            src={article.image} 
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="text-[10px] font-bold text-accent bg-blue-50 border border-blue-200 tracking-wider uppercase px-2.5 py-0.5 rounded-full w-fit">
            {article.category}
          </span>
          <h3 className="text-base md:text-lg leading-snug text-slate-900 font-bold transition-colors group-hover:text-accent line-clamp-2">
            {article.title}
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 font-normal line-clamp-2">
            {article.description}
          </p>
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-1 text-xs text-slate-500">
            <span>{article.date}</span>
            <div className="flex gap-3 text-slate-500 font-medium">
               <span className="flex items-center gap-1">
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                 {article.views}
               </span>
               <span className="flex items-center gap-1">
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78v0z"/></svg>
                 {article.likes}
               </span>
            </div>
          </div>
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
    <div ref={containerRef} className="min-h-screen bg-slate-50 pt-28 md:pt-36 pb-24 px-4 md:px-12 lg:px-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* News Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-accent text-xs font-semibold">
                  <span>{t('archive2024') || 'Dispatches & Insights'}</span>
               </div>
               <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {t('latestTitle') || 'Latest Blogs & Articles'}
               </h1>
            </div>
            
            {/* Search */}
            <div className="w-full md:w-[380px] group relative">
              <input 
                type="text" 
                placeholder={t('searchNewsPlaceholder') || 'Search blogs & articles...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-slate-200/80 rounded-xl py-2.5 px-4 pr-10 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-sm transition-all duration-200 placeholder:text-slate-400"
              />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-hover:text-accent transition-colors">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
        </div>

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

        {/* Supporting Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-6">
            {gridArticles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
        </div>

        {/* Scroll Sentinel */}
        <div ref={observerTarget} className="py-12 flex flex-col items-center justify-center gap-3 border-t border-slate-200/80">
            {loading ? (
                <div className="flex flex-col items-center gap-3">
                    <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                </div>
            ) : currentPage < totalPages ? (
                <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{t('scrollToUnlock') || 'Scroll for more'}</span>
            ) : (
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">{t('endOfArchive') || 'End of articles'}</span>
            )}
        </div>

      </div>
    </div>
  )
}

export default News
