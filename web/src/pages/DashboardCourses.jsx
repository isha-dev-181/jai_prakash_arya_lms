import React, { useEffect, useRef, useState, useLayoutEffect, useMemo } from 'react'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/courseSlice'
import ProgramCourseCard from '../components/ProgramCourseCard'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { useLanguage } from '../context/LanguageContext'

const DashboardCourses = () => {
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { courses, loading } = useSelector((state) => state.courses)
  const containerRef = useRef(null)
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [selectedDifficulty, setSelectedDifficulty] = useState('All')
  const [selectedDuration, setSelectedDuration] = useState('All hours')

  useLayoutEffect(() => {
    dispatch(fetchCourses())
    window.scrollTo(0, 0)

    const ctx = gsap.context(() => {
      gsap.fromTo('.courses-hero > *',
        { y: 30, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out' }
      )

      gsap.fromTo('.course-filter-reveal',
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out', delay: 0.1 }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [dispatch])

  const courseList = useMemo(() => (Array.isArray(courses) ? courses : []), [courses])

  // Extract unique categories dynamically from actual course API data (preserving Title Case)
  const dynamicCategories = useMemo(() => {
    const unique = new Set()
    courseList.forEach((c) => {
      const cat = c.categoryId?.name || c.category?.name || (typeof c.category === 'string' ? c.category : '')
      if (cat && cat.trim()) unique.add(cat.trim())
    })
    return ['All', ...Array.from(unique)]
  }, [courseList])

  // Filter courses based on active selections
  const filteredCourses = useMemo(() => {
    return courseList.filter((item) => {
      const catName = (item.categoryId?.name || item.category?.name || (typeof item.category === 'string' ? item.category : '')).toLowerCase()
      if (activeFilter !== 'All' && catName !== activeFilter.toLowerCase()) return false
      if (selectedDifficulty !== 'All') {
        const diff = (item.level || item.difficulty || '').toLowerCase()
        if (diff !== selectedDifficulty.toLowerCase()) return false
      }
      const q = searchQuery.trim().toLowerCase()
      if (q) {
        const matches =
          (item.title || '').toLowerCase().includes(q) ||
          (item.subtitle || '').toLowerCase().includes(q) ||
          (item.shortDescription || item.description || '').toLowerCase().includes(q) ||
          catName.includes(q)
        if (!matches) return false
      }
      return true
    })
  }, [courseList, activeFilter, selectedDifficulty, searchQuery])

  // Dynamic stats
  const totalAvailable = courseList.length
  const totalNew = courseList.filter(c => {
    if (c.isNew) return true
    if (c.createdAt) {
      const diff = new Date() - new Date(c.createdAt)
      return diff < 30 * 24 * 60 * 60 * 1000
    }
    return false
  }).length

  return (
    <div ref={containerRef} className="min-h-screen bg-[#F3F6FB] text-[#344054] pb-24 selection:bg-[#0B315B] selection:text-white font-inter">
      <DashboardHeader />

      {/* Header Banner (matching pre-login Courses page) */}
      <section className="relative overflow-hidden bg-[#0B315B] text-white border-b border-[#0B315B]/20 pt-28 sm:pt-32 pb-10 sm:pb-12">
        <div className="courses-hero max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <h1 className="font-inter text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              {t('ourCoursesTitle') || 'Learning Programs & Courses'}
            </h1>
            <p className="font-inter text-sm sm:text-base text-white/85 max-w-3xl leading-relaxed">
              Structured programs in life coaching, leadership, youth development, communication, career guidance, and civic awareness designed by Dr. Jai Prakash Arya.
            </p>
          </div>

          <div className="flex gap-8 items-center self-start md:self-auto shrink-0">
            <div className="text-left md:text-right">
              <p className="text-xs text-white/75 mb-1 font-semibold">{t('availableStat') || 'Available'}</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-white leading-none">{totalAvailable}</p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs text-white/75 mb-1 font-semibold">{t('newTodayStat') || 'New'}</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#D6A63D] leading-none">{totalNew}</p>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 py-10 space-y-8">
        {/* Search & Filter Controls */}
        <div className="course-filter-reveal flex flex-col md:flex-row md:items-center justify-between gap-4">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search programs by topic or keyword..."
            aria-label="Search programs"
            className="w-full md:max-w-sm bg-white border border-[#0B315B]/15 rounded-xl px-4 py-2.5 text-sm text-[#0B315B] placeholder:text-slate-400 focus:border-[#14559A] outline-none shadow-2xs"
          />

          <div className="flex items-center gap-6 self-end md:self-auto">
            <span className="font-inter text-xs font-bold tracking-wide text-[#14559A]">
              {filteredCourses.length} {filteredCourses.length === 1 ? 'Program' : 'Programs'} Available
            </span>
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer ${showAdvanced ? 'text-[#0B315B]' : 'text-[#344054] hover:text-[#0B315B]'}`}
            >
              <svg width="18" height="12" viewBox="0 0 24 16" fill="none" className={`transition-transform duration-300 ${showAdvanced ? 'rotate-180' : ''}`}>
                <path d="M4 4H20M7 8H17M10 12H14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <span>{showAdvanced ? 'Hide Options' : (t('advancedFiltersBtn') || 'Filters')}</span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        {dynamicCategories.length > 1 && (
          <div className="flex flex-wrap gap-2 border-b border-[#0B315B]/10 pb-4">
            {dynamicCategories.map((catName) => (
              <button
                key={catName}
                type="button"
                onClick={() => setActiveFilter(catName)}
                className={`px-4 py-2 rounded-full font-inter text-xs font-bold tracking-wide transition-all cursor-pointer ${
                  activeFilter === catName
                    ? 'bg-[#0B315B] text-white shadow-xs'
                    : 'bg-white border border-[#0B315B]/15 text-[#344054] hover:border-[#14559A] hover:text-[#0B315B]'
                }`}
              >
                {catName === 'All' ? (t('allCoursesTab') || 'All Courses') : catName}
              </button>
            ))}
          </div>
        )}

        {/* Collapsible Advanced Filters Drawer */}
        <div
          className={`overflow-hidden transition-all duration-500 ${showAdvanced ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-6 md:p-8 rounded-3xl border border-[#0B315B]/10 shadow-xs">
            {/* Difficulty Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-[#0B315B]">
                  <path d="M13 18L13 6M13 6L11 9M13 6L15 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5 18L5 12M5 12L3 15M5 12L7 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M21 18L21 2M21 2L19 5M21 2L23 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <h3 className="text-sm font-bold text-[#0B315B]">Difficulty Level</h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSelectedDifficulty(level)}
                    className={`px-4 py-2 text-xs font-semibold border transition-all duration-200 rounded-xl cursor-pointer ${
                      selectedDifficulty === level
                        ? 'bg-[#0B315B] text-white border-[#0B315B] shadow-xs'
                        : 'text-[#344054] border-[#0B315B]/15 hover:border-[#14559A] hover:text-[#0B315B] bg-[#F3F6FB]'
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
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-[#0B315B]">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" />
                  <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <h3 className="text-sm font-bold text-[#0B315B]">Duration Range</h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {['All hours', '0-2 hours', '2-5 hours', '5-10 hours', '10-20 hours', '20+ hours'].map((range) => (
                  <div
                    key={range}
                    onClick={() => setSelectedDuration(range)}
                    className="flex items-center gap-2.5 cursor-pointer group"
                  >
                    <div className={`w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center ${
                      selectedDuration === range ? 'border-[#0B315B] bg-[#0B315B]' : 'border-slate-300 group-hover:border-[#14559A]'
                    }`}>
                      {selectedDuration === range && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <span className={`text-xs font-semibold transition-colors ${selectedDuration === range ? 'text-[#0B315B]' : 'text-[#344054] group-hover:text-[#0B315B]'}`}>
                      {range}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        {loading && courseList.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-[#0B315B]/10 overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/9] bg-slate-200/80" />
                <div className="p-6 space-y-3">
                  <div className="h-5 w-3/4 bg-slate-200 rounded-md" />
                  <div className="h-4 w-full bg-slate-100 rounded-md" />
                  <div className="h-4 w-2/3 bg-slate-100 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((item) => (
              <ProgramCourseCard key={item._id || item.id || item.slug} course={item} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#0B315B]/10 p-10 text-center space-y-2">
            <p className="font-inter text-base font-bold text-[#0B315B]">No matching programs found</p>
            <p className="font-inter text-sm text-[#344054]">
              {t('noCoursesAvailable') || 'Try clearing your search or selecting another category.'}
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default DashboardCourses
