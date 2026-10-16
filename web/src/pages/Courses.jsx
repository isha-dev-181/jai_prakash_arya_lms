import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/courseSlice'

const Courses = () => {
  const dispatch = useDispatch()
  const { courses, loading, error } = useSelector((state) => state.courses)
  const [activeFilter, setActiveFilter] = useState('ALL')

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchCourses())
  }, [dispatch])

  const courseList = courses && courses.length > 0 ? courses : [
    {
      _id: 'corporate-loan-and-credit-analysis-mastery-course',
      slug: 'corporate-loan-and-credit-analysis-mastery-course',
      title: 'Corporate Loan and Credit Analysis Mastery Course',
      category: { name: 'Corporate Loans & Credit Analysis' },
      shortDescription: 'Comprehensive live, instructor-led training covering the assessment and structuring of CC, OD, LC, BG, Term Loans, LAP/LRD, and CMA preparation.',
      price: 2999,
      salePrice: 99,
      duration: 750,
      level: ['beginner', 'intermediate', 'advanced']
    }
  ]

  const filteredCourses = useMemo(() => {
    if (activeFilter === 'ALL') return courseList
    return courseList.filter(c => {
      const catName = (c.category?.name || c.category || '').toUpperCase()
      return catName.includes(activeFilter.toUpperCase())
    })
  }, [courseList, activeFilter])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-28 pb-24 selection:bg-accent selection:text-white">
      
      {/* Header */}
      <section className="bg-white border-b border-slate-200/80 pt-10 pb-14 sm:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-4">
          
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-accent border border-blue-100">
            Professional Programmes
          </span>

          <h1 className="font-inter text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            Our Training Programmes
          </h1>

          <p className="font-inter text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
            Practitioner-led executive courses in corporate lending, credit analysis, financial structuring, and risk appraisal designed by banking leaders.
          </p>

        </div>
      </section>

      {/* Courses Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 py-12 space-y-8">
        
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap gap-2">
            {['ALL', 'CORPORATE LOANS', 'CREDIT ANALYSIS'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-xl font-inter text-xs font-bold tracking-wider transition-all cursor-pointer ${
                  activeFilter === filter
                    ? 'bg-accent text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-accent hover:text-accent'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <span className="font-inter text-xs font-bold uppercase tracking-wider text-slate-400">
            {filteredCourses.length} {filteredCourses.length === 1 ? 'Programme' : 'Programmes'} Available
          </span>
        </div>

        {loading ? (
          <div className="text-center py-20 font-inter text-sm font-bold text-slate-400 animate-pulse">
            Loading courses...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const numPrice = typeof course.price === 'number' ? course.price : (parseFloat(course.price) || 0);
              const numSalePrice = typeof course.salePrice === 'number' ? course.salePrice : (course.salePrice ? parseFloat(course.salePrice) : null);
              const hasSale = numSalePrice !== null && numSalePrice > 0 && numSalePrice < numPrice;

              const activePriceDisplay = hasSale ? `₹${numSalePrice.toLocaleString('en-IN')}` : (numPrice > 0 ? `₹${numPrice.toLocaleString('en-IN')}` : 'FREE');
              const originalPriceDisplay = hasSale ? `₹${numPrice.toLocaleString('en-IN')}` : null;
              const courseIdOrSlug = course.slug || course._id;

              return (
                <div
                  key={course._id || course.slug}
                  className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-accent/40 transition-all group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-inter text-[11px] font-bold uppercase tracking-wider text-accent bg-blue-50 px-2.5 py-1 rounded-md">
                        {course.category?.name || 'Mastery Programme'}
                      </span>
                      <span className="font-inter text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                        Live Batch
                      </span>
                    </div>

                    <h2 className="font-inter text-xl font-bold text-slate-900 group-hover:text-accent transition-colors leading-snug">
                      {course.title}
                    </h2>

                    <p className="font-inter text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {course.shortDescription || course.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 font-inter text-xs text-slate-500">
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-slate-400">Batch Start</span>
                        <span className="font-semibold text-slate-800">8th August 2026</span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-slate-400">Duration</span>
                        <span className="font-semibold text-slate-800">5 Live Sessions</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 mt-6 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-inter text-xl font-black text-slate-900">{activePriceDisplay}</span>
                          {originalPriceDisplay && (
                            <span className="font-inter text-xs text-slate-400 line-through">{originalPriceDisplay}</span>
                          )}
                        </div>
                        <span className="font-inter text-[11px] text-slate-400 block">Course Fee</span>
                      </div>
                      {hasSale && (
                        <div className="text-right">
                          <span className="font-inter text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                            Save ₹{(numPrice - numSalePrice).toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                    </div>

                    <Link
                      to={`/course-detail/${courseIdOrSlug}`}
                      className="block w-full py-3 bg-accent hover:bg-blue-800 text-white font-inter text-xs font-bold uppercase tracking-wider text-center rounded-xl transition-all shadow-xs"
                    >
                      View Full Curriculum & Enrol →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}

      </section>

    </div>
  )
}

export default Courses
