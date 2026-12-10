import React, { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/courseSlice'
import ProgramCourseCard from './ProgramCourseCard'

const ProgrammeSection = () => {
  const dispatch = useDispatch()
  const { courses, loading } = useSelector((state) => state.courses)

  useEffect(() => {
    if (!courses || courses.length === 0) {
      dispatch(fetchCourses())
    }
  }, [dispatch, courses?.length])

  const displayedCourses = useMemo(() => {
    if (!Array.isArray(courses) || courses.length === 0) return []
    return [...courses]
      .sort((a, b) => {
        const posA = typeof a.coursePosition === 'number' && a.coursePosition > 0 ? a.coursePosition : 9999
        const posB = typeof b.coursePosition === 'number' && b.coursePosition > 0 ? b.coursePosition : 9999
        if (posA !== posB) return posA - posB
        if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) return a.isFeatured ? -1 : 1
        return 0
      })
      .slice(0, 6)
  }, [courses])

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-[#F3F6FB] relative overflow-hidden font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-12">

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-white text-[#0B315B] border border-[#0B315B]/15 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#D6A63D]" />
              Explore Learning Programs
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0B315B] tracking-tight leading-tight">
              Structured Tracks to{' '}
              <span className="text-[#14559A]">Learn, Grow &amp; Lead</span>
            </h2>
            <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
              Practical, module-based programs crafted from 25+ years of higher education, institutional leadership, and national youth development.
            </p>
          </div>

          <Link
            to="/courses"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white text-xs sm:text-sm font-bold tracking-wide transition-all shadow-xs shrink-0 self-start lg:self-auto"
          >
            <span>
              {courses?.length > 0 ? `View All ${courses.length} Programs` : 'View All Programs'}
            </span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Dynamic Course Cards */}
        {loading && displayedCourses.length === 0 ? (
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
        ) : displayedCourses.length === 0 ? (
          <div className="bg-white border border-[#0B315B]/10 rounded-3xl p-10 text-center space-y-3">
            <p className="text-base font-bold text-[#0B315B]">Programs are being updated</p>
            <p className="text-sm text-[#344054]">
              Published courses from the academy will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedCourses.map((course, idx) => (
              <ProgramCourseCard
                key={course._id || course.slug}
                course={course}
                className={idx >= 3 ? 'hidden md:flex' : ''}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  )
}

export default ProgrammeSection
