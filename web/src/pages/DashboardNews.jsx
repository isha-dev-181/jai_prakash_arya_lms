import React, { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchNews } from '../redux/slices/newsSlice'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardLoading from '../components/dashboard/DashboardLoading'
import { useLanguage } from '../context/LanguageContext'

const NewsCard = ({ article, variant = 'standard' }) => {
  const cardRef = useRef(null)

  if (variant === 'featured-main') {
    return (
      <Link 
        to={`/news/${article.id || 'featured'}`}
        ref={cardRef}
        className="news-dash-reveal col-span-12 lg:col-span-8 group cursor-pointer block relative h-[420px] md:h-[500px] overflow-hidden rounded-2xl shadow-sm border border-slate-200"
      >
        <div className="absolute inset-0 z-0">
          <img 
            src={article.image} 
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
        </div>
        
        <div className="relative z-10 h-full p-6 md:p-10 flex flex-col justify-end text-white">
          <span className="text-[11px] font-bold text-blue-300 tracking-wider uppercase mb-2 inline-block">
            {article.category}
          </span>
          <h2 className="text-2xl md:text-4xl font-extrabold leading-tight transition-colors group-hover:text-blue-200 mb-4 max-w-[90%]">
            {article.title}
          </h2>
          <div className="flex items-center gap-4 pt-4 border-t border-white/20 text-xs text-white/80 font-medium">
             <span>{article.date}</span>
             <span>•</span>
             <span>Featured Article</span>
          </div>
        </div>
      </Link>
    )
  }

  return (
      <Link 
        to={`/news/${article.id}`}
        ref={cardRef}
        className="news-dash-reveal col-span-12 md:col-span-6 lg:col-span-4 group cursor-pointer block bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-accent/40 transition-all duration-300"
      >
        <div className="relative aspect-[16/10] overflow-hidden mb-4 rounded-xl bg-slate-100">
          <img 
            src={article.image} 
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="text-[10px] font-bold text-accent tracking-wider uppercase">
            {article.category}
          </span>
          <h3 className="text-base md:text-lg font-bold text-slate-900 group-hover:text-accent transition-colors line-clamp-2 leading-snug">
            {article.title}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
            {article.description}
          </p>
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-2 text-xs text-slate-500 font-medium">
            <span>{article.date}</span>
            <span className="text-accent font-bold group-hover:translate-x-0.5 transition-transform">Read more →</span>
          </div>
        </div>
      </Link>
  )
}

const DashboardNews = () => {
  const containerRef = useRef(null)
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { newsList, loading, currentPage, totalPages } = useSelector((state) => state.news)

  useEffect(() => {
    dispatch(fetchNews({ page: 1, limit: 12, status: 'active' }))
  }, [dispatch])

  // Map API data to standard structure
  const formattedArticles = newsList.map(n => ({
    id: n.slug || n._id,
    category: n.categories?.[0]?.toUpperCase() || 'GENERAL',
    title: n.title,
    description: n.summary?.replace(/<[^>]*>?/gm, '')?.replace('[&hellip;]', '...'),
    date: new Date(n.publishedAt || n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    image: (() => {
        const url = n.imageUrl || n.coverImage || n.image;
        if (!url) return '/news_placeholder.png';
        const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
        const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
        const finalUrl = url.startsWith('http') ? url : `${baseUrl}/uploads/news/${url}`;
        return encodeURI(finalUrl);
    })()
  }))

  const featuredMain = formattedArticles[0]
  const gridArticles = formattedArticles.slice(1)

  // Infinite Scroll Logic
  const observerTarget = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !loading && currentPage < totalPages) {
          dispatch(fetchNews({ page: currentPage + 1, limit: 12, status: 'active' }))
        }
      },
      { threshold: 0.1 }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => observer.disconnect()
  }, [dispatch, currentPage, totalPages, loading])

  useEffect(() => {
    if (loading || formattedArticles.length === 0) return

    window.scrollTo(0, 0)
    const ctx = gsap.context(() => {
      gsap.fromTo('.news-dash-reveal',
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power2.out', stagger: 0.08 }
      )
    }, containerRef)
    return () => ctx.revert()
  }, [loading, formattedArticles.length])

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 pb-20">
      <DashboardHeader />
      
      <main className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto space-y-10">
        {/* Header Area */}
        <div className="space-y-2 news-dash-reveal">
           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-xs font-bold uppercase tracking-wider">
             <span>Market & Financial Updates</span>
           </div>
           <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
              {t('news') || 'Blogs & Insights'}
           </h1>
           <p className="text-sm md:text-base text-slate-600 max-w-2xl">
              Stay ahead with curated industry blogs, financial trends, and educational reports.
           </p>
        </div>

        {/* Featured + Info Side Banner */}
        <div className="grid grid-cols-12 gap-6">
           {featuredMain && <NewsCard article={featuredMain} variant="featured-main" />}
           <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl flex flex-col items-center justify-center gap-4 text-center shadow-sm news-dash-reveal">
                 <div className="w-12 h-12 bg-blue-50 text-accent rounded-xl flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                 </div>
                 <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Market Verified Intelligence</h4>
                 <p className="text-xs text-slate-600 leading-relaxed">Verified daily updates and analysis curated by leading industry professionals.</p>
              </div>
              <div className="bg-blue-50/70 border border-blue-200/80 p-6 md:p-8 rounded-2xl h-full flex flex-col justify-center space-y-2 news-dash-reveal">
                 <span className="text-[11px] font-bold text-accent uppercase tracking-wider">Industry Watch</span>
                 <p className="text-base md:text-lg font-bold text-slate-900 leading-snug">Explore in-depth market commentaries and macro analysis.</p>
              </div>
           </div>
        </div>

        {/* Grid Articles */}
        <div className="grid grid-cols-12 gap-6">
           {gridArticles.map((article) => (
              <NewsCard key={article.id} article={article} />
           ))}
        </div>

        {/* Scroll Sentinel */}
        <div ref={observerTarget} className="py-12 flex flex-col items-center justify-center gap-3">
            {loading ? (
                <DashboardLoading />
            ) : currentPage < totalPages ? (
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider animate-pulse">Loading more blogs...</span>
            ) : (
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <div className="h-[1px] w-12 bg-slate-200" />
                    <span>All articles loaded</span>
                    <div className="h-[1px] w-12 bg-slate-200" />
                </div>
            )}
        </div>
      </main>
    </div>
  )
}

export default DashboardNews
