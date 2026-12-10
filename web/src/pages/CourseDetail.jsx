import React, { useEffect, useState, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourseDetail, fetchCourses } from '../redux/slices/courseSlice'
import sanitizeDisplay from '../utils/textSanitize'
import {
  resolveCourseImage,
  getActivePlans,
  getCoursePricingSummary,
  formatCourseDuration
} from '../utils/courseMedia'
import CourseLandingSections from '../components/CourseLandingSections'
import ProgramCourseCard from '../components/ProgramCourseCard'

const CourseDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentCourse, courses, detailLoading } = useSelector((state) => state.courses)
  const [expandedModules, setExpandedModules] = useState(new Set([0]))
  const [selectedPlanId, setSelectedPlanId] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    if (id) {
      dispatch(fetchCourseDetail(id))
    }
    if (!courses || courses.length === 0) {
      dispatch(fetchCourses())
    }
  }, [dispatch, id, courses?.length])

  const activePlans = useMemo(() => getActivePlans(currentCourse), [currentCourse])

  useEffect(() => {
    if (activePlans.length > 0) {
      setSelectedPlanId(activePlans[0]._id || activePlans[0].name)
    } else {
      setSelectedPlanId(null)
    }
  }, [activePlans])

  const selectedPlan = useMemo(() => {
    if (activePlans.length === 0) return null
    return activePlans.find((p) => (p._id || p.name) === selectedPlanId) || activePlans[0]
  }, [activePlans, selectedPlanId])

  const relatedPrograms = useMemo(() => {
    if (!Array.isArray(courses) || !currentCourse) return []
    return courses
      .filter((c) => c._id !== currentCourse._id && c.slug !== currentCourse.slug)
      .slice(0, 3)
  }, [courses, currentCourse])

  const toggleModule = (idx) => {
    setExpandedModules((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  if (detailLoading) {
    return (
      <div className="min-h-screen bg-[#F3F6FB] pt-36 pb-24 px-4 sm:px-6 md:px-12 lg:px-16 font-inter">
        <div className="max-w-6xl mx-auto space-y-8 animate-pulse">
          <div className="h-4 w-48 bg-slate-200 rounded" />
          <div className="bg-white rounded-3xl p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              <div className="aspect-[16/9] bg-slate-200 rounded-2xl" />
              <div className="h-8 w-3/4 bg-slate-200 rounded" />
              <div className="h-4 w-full bg-slate-100 rounded" />
            </div>
            <div className="lg:col-span-4 bg-slate-100 rounded-2xl h-72" />
          </div>
        </div>
      </div>
    )
  }

  if (!currentCourse) {
    return (
      <div className="min-h-screen bg-[#F3F6FB] pt-36 pb-24 px-4 sm:px-6 md:px-12 lg:px-16 font-inter">
        <div className="max-w-2xl mx-auto bg-white border border-[#0B315B]/10 rounded-3xl p-10 text-center space-y-4 shadow-xs">
          <h1 className="text-2xl font-black text-[#0B315B]">Program Not Found</h1>
          <p className="text-sm text-[#344054]">
            The requested course could not be found or is no longer published.
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white text-xs font-bold tracking-wide transition-colors"
          >
            Browse All Programs →
          </Link>
        </div>
      </div>
    )
  }

  const course = currentCourse
  const bannerUrl = resolveCourseImage(course)
  const categoryName = course.categoryId?.name || course.category?.name || ''
  const instructorName =
    course.instructorId?.fullName ||
    course.instructorId?.name ||
    course.instructor?.fullName ||
    course.instructor?.name ||
    (typeof course.instructor === 'string' ? course.instructor : '')
  const modules = Array.isArray(course.modules) ? course.modules : []
  const learningOutcomes = Array.isArray(course.learningOutcomes) ? course.learningOutcomes.filter(Boolean) : []
  const targetAudience = Array.isArray(course.targetAudience) ? course.targetAudience.filter(Boolean) : []
  const durationLabel = formatCourseDuration(course.duration)
  const pricingSummary = getCoursePricingSummary(course)

  const handleEnroll = () => {
    const planQuery = selectedPlan?._id ? `&plan_id=${selectedPlan._id}` : ''
    navigate(`/checkout?course_id=${course._id}${planQuery}`, {
      state: { course, selectedPlan }
    })
  }

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#344054] pt-32 sm:pt-36 pb-24 font-inter selection:bg-[#0B315B] selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-10">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[#14559A]">
          <Link to="/courses" className="hover:text-[#0B315B] hover:underline">Programs</Link>
          <span>/</span>
          <span className="text-[#0B315B] truncate">{sanitizeDisplay(course.title)}</span>
        </div>

        {/* Hero Summary Card */}
        <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            {/* Course Banner */}
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#0B315B]/10 bg-[#EBF1F8]">
              <img
                src={bannerUrl}
                alt={sanitizeDisplay(course.title)}
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = '/images/programs-workshop.jpg'
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B315B]/45 via-transparent to-transparent" />
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/95 text-[#0B315B] shadow-xs">
                {sanitizeDisplay(categoryName)}
              </span>
              {course.isLive && (
                <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#0B315B] text-[#D6A63D] shadow-xs">
                  Live Program
                </span>
              )}
            </div>

            <div className="space-y-3">
              {course.subtitle && (
                <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#14559A]">
                  {sanitizeDisplay(course.subtitle)}
                </p>
              )}

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0B315B] tracking-tight leading-tight">
                {sanitizeDisplay(course.title)}
              </h1>

              <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
                {sanitizeDisplay(course.description || course.shortDescription)}
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-[#0B315B]">
                {instructorName && <span>Instructor: <strong className="text-[#14559A]">{sanitizeDisplay(instructorName)}</strong></span>}
                <span>Modules: <strong className="text-[#14559A]">{modules.length}</strong></span>
                {durationLabel && <span>Duration: <strong className="text-[#14559A]">{durationLabel}</strong></span>}
              </div>
            </div>
          </div>

          {/* Right Enrollment & Dynamic Plans Box */}
          <div className="lg:col-span-5 bg-[#F3F6FB] border border-[#0B315B]/12 rounded-2xl p-6 space-y-5 lg:sticky lg:top-28">
            {activePlans.length > 0 ? (
              <div className="space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#14559A] block">
                  Select Program Plan
                </span>
                <div className="space-y-2.5">
                  {activePlans.map((plan) => {
                    const key = plan._id || plan.name
                    const isSelected = (selectedPlan?._id || selectedPlan?.name) === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedPlanId(key)}
                        className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-white border-[#0B315B] ring-2 ring-[#0B315B]/15 shadow-xs'
                            : 'bg-white/70 border-[#0B315B]/12 hover:border-[#14559A]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-0.5">
                            <p className="text-sm font-bold text-[#0B315B]">{sanitizeDisplay(plan.name)}</p>
                            {plan.durationLabel && (
                              <span className="inline-block text-[11px] font-semibold text-[#14559A]">
                                Access: {plan.durationLabel}
                              </span>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-lg font-black text-[#0B315B]">
                              {plan.effectivePrice > 0 ? `₹${plan.effectivePrice.toLocaleString('en-IN')}` : 'Free'}
                            </span>
                            {plan.hasSale && (
                              <span className="block text-[11px] text-slate-400 line-through">
                                ₹{plan.regularPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                        </div>
                        {plan.description && (
                          <p className="text-xs text-[#344054] mt-2 leading-relaxed">
                            {sanitizeDisplay(plan.description)}
                          </p>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : !pricingSummary.isFree ? (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#14559A] block">Program Fee</span>
                <div className="flex items-baseline gap-2.5 mt-1">
                  <p className="text-3xl font-black text-[#0B315B]">
                    ₹{pricingSummary.price.toLocaleString('en-IN')}
                  </p>
                  {pricingSummary.originalPrice && (
                    <span className="text-sm text-slate-400 line-through">
                      ₹{pricingSummary.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#14559A] block">Program Access</span>
                <p className="text-xl font-black text-[#0B315B] mt-1">Open Enrollment</p>
              </div>
            )}

            <button
              type="button"
              onClick={handleEnroll}
              className="w-full py-3.5 px-6 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer shadow-xs"
            >
              {selectedPlan
                ? `Enroll in ${selectedPlan.name} →`
                : pricingSummary.isFree
                  ? 'Start Learning Free →'
                  : 'Enroll Now →'}
            </button>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent('open-book-consultation', { detail: { service: course.title } }))
              }
              className="w-full py-3 px-6 rounded-full bg-white border-2 border-[#D6A63D] text-[#0B315B] hover:bg-[#FDF7E7]/60 font-bold text-xs text-center tracking-wide transition-colors cursor-pointer"
            >
              Book Guidance Consultation
            </button>
          </div>
        </section>

        {/* Admin-Configured Landing Page Sections */}
        <CourseLandingSections sections={course.landingPageSections} />

        {/* Learning Objectives & Who Should Join */}
        {(learningOutcomes.length > 0 || targetAudience.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {learningOutcomes.length > 0 && (
              <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="text-xl font-black text-[#0B315B]">Learning Objectives &amp; Skills</h2>
                <ul className="space-y-2.5">
                  {learningOutcomes.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#344054]">
                      <span className="w-5 h-5 rounded-full bg-[#0B315B] text-[#D6A63D] flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">✓</span>
                      <span>{sanitizeDisplay(item)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {targetAudience.length > 0 && (
              <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="text-xl font-black text-[#0B315B]">Who Should Join?</h2>
                <ul className="space-y-2.5">
                  {targetAudience.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#344054]">
                      <span className="w-2 h-2 rounded-full bg-[#D6A63D] shrink-0 mt-2" />
                      <span>{sanitizeDisplay(item)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {/* Expandable Curriculum */}
        {modules.length > 0 && (
          <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Curriculum Structure</span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">Modules &amp; Lessons</h2>
            </div>

            <div className="space-y-3.5">
              {modules.map((mod, idx) => {
                const isOpen = expandedModules.has(idx)
                return (
                  <div key={mod._id || idx} className="border border-[#0B315B]/12 rounded-2xl overflow-hidden bg-[#F3F6FB]/60">
                    <button
                      type="button"
                      onClick={() => toggleModule(idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#F3F6FB] transition-colors"
                    >
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#14559A]">
                          Module {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-[#0B315B]">
                          {sanitizeDisplay(mod.title)}
                        </h3>
                        {mod.description && (
                          <p className="text-xs text-[#344054]">{sanitizeDisplay(mod.description)}</p>
                        )}
                      </div>
                      <span className="text-lg font-bold text-[#0B315B] shrink-0">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>

                    {isOpen && mod.lessons?.length > 0 && (
                      <div className="px-5 pb-4 pt-1 border-t border-[#0B315B]/10 bg-white space-y-2">
                        {mod.lessons.map((lesson, lIdx) => (
                          <div key={lesson._id || lIdx} className="flex items-center gap-3 py-1.5 text-xs sm:text-sm text-[#344054]">
                            <span className="w-5 h-5 rounded-md bg-[#F3F6FB] text-[#14559A] font-bold text-[10px] flex items-center justify-center shrink-0">
                              {lIdx + 1}
                            </span>
                            <span>{sanitizeDisplay(lesson.title || lesson)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Related Programs */}
        {relatedPrograms.length > 0 && (
          <section className="space-y-6 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-black text-[#0B315B]">Related Programs</h2>
              <Link to="/courses" className="text-xs font-bold text-[#14559A] hover:underline">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPrograms.map((rel) => (
                <ProgramCourseCard key={rel._id || rel.slug} course={rel} />
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}

export default CourseDetail
