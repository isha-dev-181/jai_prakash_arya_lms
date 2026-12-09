import React, { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/courseSlice'

const PROPOSED_PROGRAMS = [
  {
    _id: 'life-coaching-and-personal-growth',
    slug: 'life-coaching-and-personal-growth',
    title: 'Life Coaching & Personal Growth',
    category: { name: 'Life Coaching & Personal Growth' },
    shortDescription: 'Build self-awareness, goal clarity, self-belief, daily discipline, resilience, and a structured personal action plan.',
    instructor: 'Dr. Jai Prakash Arya',
    isDraftOutline: true,
    modulesCount: 6
  },
  {
    _id: 'career-development-and-academic-guidance',
    slug: 'career-development-and-academic-guidance',
    title: 'Career Development & Academic Guidance',
    category: { name: 'Career Development & Academic Guidance' },
    shortDescription: 'Explore career opportunities, identify core strengths, plan academic milestones, and prepare confidently for interviews.',
    instructor: 'Dr. Jai Prakash Arya',
    isDraftOutline: true,
    modulesCount: 6
  },
  {
    _id: 'youth-development-and-personality-development',
    slug: 'youth-development-and-personality-development',
    title: 'Youth Development & Personality Development',
    category: { name: 'Youth Development & Personality Development' },
    shortDescription: 'Cultivate self-confidence, personal identity, responsibility, positive habits, teamwork, and community participation.',
    instructor: 'Dr. Jai Prakash Arya',
    isDraftOutline: true,
    modulesCount: 6
  },
  {
    _id: 'leadership-and-confidence-building',
    slug: 'leadership-and-confidence-building',
    title: 'Leadership & Confidence Building',
    category: { name: 'Leadership & Confidence Building' },
    shortDescription: 'Master leadership qualities, decision-making, team collaboration, conflict management, and a personal leadership roadmap.',
    instructor: 'Dr. Jai Prakash Arya',
    isDraftOutline: true,
    modulesCount: 6
  },
  {
    _id: 'communication-and-public-speaking',
    slug: 'communication-and-public-speaking',
    title: 'Communication & Public Speaking',
    category: { name: 'Communication & Public Speaking' },
    shortDescription: 'Strengthen verbal and non-verbal communication, presentation structure, stage confidence, and audience engagement.',
    instructor: 'Dr. Jai Prakash Arya',
    isDraftOutline: true,
    modulesCount: 6
  },
  {
    _id: 'political-science-and-civic-awareness',
    slug: 'political-science-and-civic-awareness',
    title: 'Political Science & Civic Awareness',
    category: { name: 'Political Science & Civic Awareness' },
    shortDescription: 'Understand democracy, constitutional values, political institutions, governance, critical thinking, and civic responsibility.',
    instructor: 'Dr. Jai Prakash Arya',
    isDraftOutline: true,
    modulesCount: 6
  },
  {
    _id: 'educational-consulting-and-student-success',
    slug: 'educational-consulting-and-student-success',
    title: 'Educational Consulting & Student Success',
    category: { name: 'Educational Consulting' },
    shortDescription: 'Develop effective study strategies, academic discipline, time management, research habits, and a personal improvement plan.',
    instructor: 'Dr. Jai Prakash Arya',
    isDraftOutline: true,
    modulesCount: 6
  }
]

const CATEGORIES = [
  'ALL',
  'Life Coaching & Personal Growth',
  'Career Development & Academic Guidance',
  'Youth Development & Personality Development',
  'Leadership & Confidence Building',
  'Communication & Public Speaking',
  'Political Science & Civic Awareness',
  'Educational Consulting'
]

const Courses = () => {
  const dispatch = useDispatch()
  const { courses, loading } = useSelector((state) => state.courses)
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchCourses())
  }, [dispatch])

  const courseList = courses && courses.length > 0 ? courses : PROPOSED_PROGRAMS

  const filteredCourses = useMemo(() => {
    return courseList.filter((c) => {
      const catName = (c.category?.name || c.category || '').toLowerCase()
      const matchesCat = activeFilter === 'ALL' || catName.includes(activeFilter.toLowerCase())
      const q = searchQuery.trim().toLowerCase()
      const matchesQuery =
        !q ||
        (c.title || '').toLowerCase().includes(q) ||
        (c.shortDescription || c.description || '').toLowerCase().includes(q) ||
        catName.includes(q)
      return matchesCat && matchesQuery
    })
  }, [courseList, activeFilter, searchQuery])

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#344054] pt-32 sm:pt-36 pb-24 selection:bg-[#0B315B] selection:text-white">
      
      {/* Header */}
      <section className="bg-white border-b border-[#0B315B]/10 pt-10 pb-14 sm:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F3F6FB] text-[#0B315B] border border-[#0B315B]/15">
            Learn. Grow. Lead.
          </span>

          <h1 className="font-inter text-3xl sm:text-4xl md:text-5xl font-black text-[#0B315B] tracking-tight">
            Learning Programs &amp; Courses
          </h1>

          <p className="font-inter text-base sm:text-lg text-[#344054] max-w-3xl leading-relaxed">
            Structured programs in life coaching, leadership, youth development, communication, career guidance, and civic awareness designed by Dr. Jai Prakash Arya.
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 py-10 space-y-8">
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

        <div className="flex flex-wrap gap-2 border-b border-[#0B315B]/10 pb-4">
          {CATEGORIES.map((filter) => (
            <button
              key={filter}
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

        {loading ? (
          <div className="text-center py-20 font-inter text-sm font-bold text-[#14559A] animate-pulse">
            Loading programs...
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-white border border-[#0B315B]/10 rounded-3xl p-10 text-center space-y-2">
            <p className="font-inter text-base font-bold text-[#0B315B]">No matching programs found</p>
            <p className="font-inter text-sm text-[#344054]">Try clearing your search or selecting another category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const numPrice = typeof course.price === 'number' ? course.price : parseFloat(course.price)
              const numSalePrice = typeof course.salePrice === 'number' ? course.salePrice : (course.salePrice ? parseFloat(course.salePrice) : null)
              const hasConfiguredPrice = !Number.isNaN(numPrice) && numPrice > 0
              const hasSale = hasConfiguredPrice && numSalePrice !== null && !Number.isNaN(numSalePrice) && numSalePrice > 0 && numSalePrice < numPrice
              const courseIdOrSlug = course.slug || course._id
              const instructorName = course.instructor?.name || (typeof course.instructor === 'string' ? course.instructor : 'Dr. Jai Prakash Arya')

              return (
                <div
                  key={course._id || course.slug}
                  className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#D6A63D] transition-all group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-inter text-[11px] font-bold uppercase tracking-wider text-[#0B315B] bg-[#F3F6FB] px-2.5 py-1 rounded-md">
                        {course.category?.name || 'Program'}
                      </span>
                      {course.isDraftOutline && (
                        <span className="font-inter text-[10px] font-bold uppercase tracking-wider text-[#0B315B] bg-[#D6A63D]/25 px-2 py-0.5 rounded-md">
                          Curriculum Outline
                        </span>
                      )}
                    </div>

                    <h2 className="font-inter text-xl font-bold text-[#0B315B] group-hover:text-[#14559A] transition-colors leading-snug">
                      {course.title}
                    </h2>

                    <p className="font-inter text-xs sm:text-sm text-[#344054] leading-relaxed line-clamp-3">
                      {course.shortDescription || course.description}
                    </p>

                    <div className="pt-2 border-t border-slate-100 font-inter text-xs text-[#344054] flex items-center justify-between">
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-slate-400">Instructor</span>
                        <span className="font-semibold text-[#0B315B]">{instructorName}</span>
                      </div>
                      {course.duration ? (
                        <div className="text-right">
                          <span className="block text-[10px] uppercase font-bold text-slate-400">Duration</span>
                          <span className="font-semibold text-[#0B315B]">{course.duration}</span>
                        </div>
                      ) : course.modulesCount ? (
                        <div className="text-right">
                          <span className="block text-[10px] uppercase font-bold text-slate-400">Structure</span>
                          <span className="font-semibold text-[#0B315B]">{course.modulesCount} Modules</span>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="pt-5 border-t border-slate-100 mt-5 space-y-3">
                    {hasConfiguredPrice && (
                      <div className="flex items-baseline gap-2">
                        <span className="font-inter text-xl font-black text-[#0B315B]">
                          ₹{(hasSale ? numSalePrice : numPrice).toLocaleString('en-IN')}
                        </span>
                        {hasSale && (
                          <span className="font-inter text-xs text-slate-400 line-through">
                            ₹{numPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    )}

                    <Link
                      to={`/course-detail/${courseIdOrSlug}`}
                      className="block w-full py-3 bg-[#0B315B] hover:bg-[#14559A] text-white font-inter text-xs font-bold tracking-wide text-center rounded-full transition-all shadow-xs"
                    >
                      Explore Course →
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
