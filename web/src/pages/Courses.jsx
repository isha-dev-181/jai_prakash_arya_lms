import React, { useEffect, useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/courseSlice'
import ProgramCourseCard from '../components/ProgramCourseCard'

const Courses = () => {
  const dispatch = useDispatch()
  const { courses, loading } = useSelector((state) => state.courses)
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchCourses())
  }, [dispatch])

  const courseList = useMemo(() => (Array.isArray(courses) ? courses : []), [courses])

  const categories = useMemo(() => {
    const unique = new Set()
    courseList.forEach((c) => {
      const cat = c.categoryId?.name || c.category?.name || (typeof c.category === 'string' ? c.category : '')
      if (cat && cat.trim()) unique.add(cat.trim())
    })
    return ['ALL', ...Array.from(unique)]
  }, [courseList])

  const filteredCourses = useMemo(() => {
    return courseList.filter((c) => {
      const catName = (c.categoryId?.name || c.category?.name || (typeof c.category === 'string' ? c.category : '')).toLowerCase()
      const matchesCat = activeFilter === 'ALL' || catName === activeFilter.toLowerCase()
      const q = searchQuery.trim().toLowerCase()
      const matchesQuery =
        !q ||
        (c.title || '').toLowerCase().includes(q) ||
        (c.subtitle || '').toLowerCase().includes(q) ||
        (c.shortDescription || c.description || '').toLowerCase().includes(q) ||
        catName.includes(q)
      return matchesCat && matchesQuery
    })
  }, [courseList, activeFilter, searchQuery])

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#344054] pb-24 selection:bg-[#0B315B] selection:text-white">

      {/* Header */}
      <section className="relative overflow-hidden bg-[#0B315B] text-white border-b border-[#0B315B]/20 pt-36 sm:pt-40 pb-10 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-3 relative z-10">
          <h1 className="font-inter text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Learning Programs &amp; Courses
          </h1>

          <p className="font-inter text-sm sm:text-base text-white/85 max-w-3xl leading-relaxed">
            Structured programs in life coaching, leadership, youth development, communication, career guidance, and civic awareness designed by Dr. Jai Prakash Arya.
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search programs by topic or keyword..."
            aria-label="Search programs"
            className="w-full md:max-w-sm bg-white border border-[#0B315B]/15 rounded-xl px-4 py-2.5 text-sm text-[#0B315B] placeholder:text-slate-400 focus:border-[#14559A] outline-none shadow-2xs"
          />
          <span className="font-inter text-xs font-bold uppercase tracking-wider text-[#14559A]">
            {filteredCourses.length} {filteredCourses.length === 1 ? 'Program' : 'Programs'} Available
          </span>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2 border-b border-[#0B315B]/10 pb-4">
            {categories.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-full font-inter text-xs font-bold tracking-wide transition-all cursor-pointer ${
                  activeFilter === filter
                    ? 'bg-[#0B315B] text-white shadow-xs'
                    : 'bg-white border border-[#0B315B]/15 text-[#344054] hover:border-[#14559A] hover:text-[#0B315B]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        )}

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
        ) : filteredCourses.length === 0 ? (
          <div className="bg-white border border-[#0B315B]/10 rounded-3xl p-10 text-center space-y-2">
            <p className="font-inter text-base font-bold text-[#0B315B]">No matching programs found</p>
            <p className="font-inter text-sm text-[#344054]">Try clearing your search or selecting another category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <ProgramCourseCard key={course._id || course.slug} course={course} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Courses
