import React, { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/courseSlice'
import RollingText from '../components/RollingText'
import CourseCard from '../components/CourseCard'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { useLanguage } from '../context/LanguageContext'

const DashboardCourses = () => {
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { courses, loading, error } = useSelector((state) => state.courses)
  const containerRef = useRef(null)
  const [activeFilter, setActiveFilter] = useState('ALL COURSES')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [selectedDifficulty, setSelectedDifficulty] = useState('All')
  const [selectedDuration, setSelectedDuration] = useState('All hours')

  useLayoutEffect(() => {
    dispatch(fetchCourses())
    window.scrollTo(0, 0)
    
    const ctx = gsap.context(() => {
      // 1. Hero Entrance
      gsap.fromTo('.courses-hero > *', 
        { y: 30, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out' }
      )

      // 2. Filter Row Entrance
      gsap.fromTo('.course-filter-reveal', 
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out', delay: 0.1 }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [dispatch])

  // Extract unique categories dynamically from actual course API data
  const dynamicCategories = ['ALL COURSES', ...new Set((courses || []).map(c => {
    const cat = c.category?.name || c.category;
    return typeof cat === 'string' && cat.trim() ? cat.toUpperCase().trim() : '';
  }).filter(Boolean))]

  // Filter courses based on active selections
  const filteredCourses = (courses || []).filter(item => {
    if (activeFilter !== 'ALL COURSES') {
      const cat = (item.category?.name || item.category || '').toUpperCase();
      if (!cat.includes(activeFilter)) return false;
    }
    if (selectedDifficulty !== 'All') {
      const diff = (item.level || item.difficulty || '').toLowerCase();
      if (diff !== selectedDifficulty.toLowerCase()) return false;
    }
    return true;
  })

  // Dynamic stats
  const totalAvailable = courses?.length || 0
  const totalNew = courses?.filter(c => {
    if (c.isNew) return true;
    if (c.createdAt) {
      const diff = new Date() - new Date(c.createdAt);
      return diff < 30 * 24 * 60 * 60 * 1000; // within 30 days
    }
    return false;
  }).length || 0

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 selection:bg-accent/40 selection:text-white pb-20">
      <DashboardHeader />

      <main className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto space-y-10">
        {/* 1. Page Header */}
        <div className="courses-hero flex flex-col md:flex-row md:items-end justify-between items-start gap-6">
          <div className="space-y-2">
             <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-xs font-bold uppercase tracking-wider">
               <span>{t('curatedCatalog') || 'Curated Catalog'}</span>
             </div>
             <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                {t('ourCoursesTitle') || 'All Courses'}
             </h1>
             <p className="text-sm md:text-base text-slate-600 max-w-2xl">
                Explore our full library of career-building financial, market analysis, and trading curriculum.
             </p>
          </div>
          
          <div className="flex gap-8 items-center self-end md:self-auto pb-1">
             <div className="text-right group relative">
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">{t('availableStat') || 'Available'}</p>
                <p className="text-3xl font-extrabold text-slate-900 leading-none">{totalAvailable}</p>
             </div>
             <div className="text-right group relative">
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">{t('newTodayStat') || 'New'}</p>
                <p className="text-3xl font-extrabold text-slate-900 leading-none">{totalNew}</p>
             </div>
          </div>
        </div>

        {/* 2. Tactical Filter Bar */}
        <div className="course-filter-reveal flex flex-col md:flex-row justify-between items-center py-4 border-y border-slate-200/80 gap-6">
           <div className="flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/80 overflow-x-auto scrollbar-hide w-full md:w-auto">
              {dynamicCategories.map((catName) => (
                 <button 
                   key={catName}
                   onClick={() => setActiveFilter(catName)}
                   className={`text-xs font-bold uppercase tracking-wider transition-all relative px-4 py-2.5 rounded-xl whitespace-nowrap
                     ${activeFilter === catName ? 'text-white bg-accent shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'}`}
                 >
                    {catName === 'ALL COURSES' ? (t('allCoursesTab') || 'All Courses') : catName}
                 </button>
              ))}
           </div>
           
           <div className="flex items-center gap-6 self-end md:self-auto">
              <span className="text-xs text-slate-500 font-medium">
                 {t('showingCoursesLabel') || 'Showing Courses:'} {filteredCourses.length}
              </span>
              <button 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className={`flex items-center gap-2 text-xs text-slate-700 font-bold transition-colors group/filters ${showAdvanced ? 'text-accent' : 'hover:text-accent'}`}
              >
                <svg width="18" height="12" viewBox="0 0 24 16" fill="none" className={`transition-transform duration-300 ${showAdvanced ? 'rotate-180' : ''}`}>
                  <path d="M4 4H20M7 8H17M10 12H14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
                <span>{showAdvanced ? "HIDE OPTIONS" : (t('advancedFiltersBtn') || 'Filters')}</span>
              </button>
           </div>
        </div>

        {/* 2.1 Collapsible Advanced Filters Drawer */}
        <div 
          className={`overflow-hidden transition-all duration-500 ${showAdvanced ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-6 md:p-8 rounded-2xl border border-slate-200/80 shadow-sm">
             {/* Difficulty Section */}
             <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-accent">
                      <path d="M13 18L13 6M13 6L11 9M13 6L15 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M5 18L5 12M5 12L3 15M5 12L7 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M21 18L21 2M21 2L19 5M21 2L23 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                   </svg>
                   <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Difficulty Level</h3>
                </div>
                
                <div className="flex flex-wrap gap-2">
                   {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
                     <button
                       key={level}
                       onClick={() => setSelectedDifficulty(level)}
                       className={`px-4 py-2 text-xs font-semibold tracking-wide border transition-all duration-200 rounded-xl ${
                         selectedDifficulty === level 
                         ? 'bg-accent text-white border-accent shadow-sm' 
                         : 'text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900 bg-slate-50'
                       }`}
                     >
                       {level}
                     </button>
                   ))}
                </div>
             </div>

             {/* Duration Section */}
             <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-accent">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5"/>
                      <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                   </svg>
                   <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Duration Range</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                   {['All hours', '0-2 hours', '2-5 hours', '5-10 hours', '10-20 hours', '20+ hours'].map((range) => (
                     <div 
                       key={range}
                       onClick={() => setSelectedDuration(range)}
                       className="flex items-center gap-2.5 cursor-pointer group"
                     >
                        <div className={`w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center ${
                          selectedDuration === range ? 'border-accent bg-blue-50' : 'border-slate-300 group-hover:border-slate-400'
                        }`}>
                           <div className={`w-1.5 h-1.5 rounded-full bg-accent transition-transform ${
                             selectedDuration === range ? 'scale-100' : 'scale-0'
                           }`} />
                        </div>
                        <span className={`text-xs transition-colors ${
                          selectedDuration === range ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'
                        }`}>
                          {range}
                        </span>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>

        {/* 3. Course Grid */}
        <div className="course-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-20">
              <div className="w-10 h-10 border-3 border-accent/20 border-t-accent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Loading Courses...</p>
            </div>
          ) : error ? (
            <div className="col-span-full text-center py-20 text-red-600 text-xs font-bold uppercase tracking-wider">{t('failedToLoad') || 'Failed to load courses'}</div>
          ) : filteredCourses && filteredCourses.length > 0 ? (
            filteredCourses.map((item) => {
              const numPrice = typeof item.price === 'number' ? item.price : (parseFloat(item.price) || 0);
              const numSalePrice = typeof item.salePrice === 'number' ? item.salePrice : (item.salePrice ? parseFloat(item.salePrice) : null);
              const hasSale = numSalePrice !== null && numSalePrice > 0 && numSalePrice < numPrice;

              const displayPrice = hasSale ? `₹${numSalePrice.toLocaleString('en-IN')}` : (numPrice > 0 ? `₹${numPrice.toLocaleString('en-IN')}` : 'FREE');
              const originalPrice = hasSale ? `₹${numPrice.toLocaleString('en-IN')}` : null;

              return (
                <CourseCard 
                  key={item._id || item.id} 
                  item={{
                    id: item._id || item.id,
                    title: item.title,
                    category: item.category?.name || item.category || 'COURSE',
                    description: item.shortDescription || item.description,
                    price: displayPrice,
                    originalPrice: originalPrice,
                    image: (() => {
                        const thumb = item.thumbnail;
                        if (!thumb) return '/herocard.png';
                        if (thumb.startsWith('http')) return thumb;
                        const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
                        const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                        return `${baseUrl}${thumb.startsWith('/') ? '' : '/'}${thumb}`;
                    })(),
                    isNew: Boolean(item.isNew),
                  }} 
                />
              );
            })
          ) : (
            <div className="col-span-full bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-500 text-xs font-semibold">
              {t('noCoursesAvailable') || 'No courses found matching your criteria.'}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default DashboardCourses
