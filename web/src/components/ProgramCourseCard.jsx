import React from 'react'
import { Link } from 'react-router-dom'
import sanitizeDisplay from '../utils/textSanitize'
import {
  resolveCourseImage,
  getCoursePricingSummary,
  formatCourseDuration
} from '../utils/courseMedia'

const ProgramCourseCard = ({ course, className = '' }) => {
  const courseIdOrSlug = course.slug || course._id
  const bannerUrl = resolveCourseImage(course)
  const categoryName =
    course.categoryId?.name ||
    course.category?.name ||
    (typeof course.category === 'string' ? course.category : '')
  const instructorName =
    course.instructorId?.fullName ||
    course.instructorId?.name ||
    course.instructor?.fullName ||
    course.instructor?.name ||
    (typeof course.instructor === 'string' ? course.instructor : '')

  const modulesCount = Array.isArray(course.modules) && course.modules.length > 0
    ? course.modules.length
    : course.modulesCount || null
  const durationLabel = formatCourseDuration(course.duration)
  const pricing = getCoursePricingSummary(course)
  const summaryText = course.shortDescription || course.subtitle || course.description || ''

  return (
    <Link
      to={`/course-detail/${courseIdOrSlug}`}
      className={`group bg-white rounded-3xl border border-[#0B315B]/10 hover:border-[#D6A63D] shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden ${className}`}
    >
      <div>
        {/* Course Banner */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EBF1F8]">
          {bannerUrl ? (
            <img
              src={bannerUrl}
              alt={sanitizeDisplay(course.title)}
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B315B]/10 to-[#14559A]/15 text-xs font-bold uppercase tracking-wider text-[#0B315B]/50">
              No Banner
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B315B]/55 via-[#0B315B]/10 to-transparent" />

          {/* Top-left Category Pill (only when present on course) */}
          {categoryName && (
            <span className="absolute top-3.5 left-3.5 max-w-[70%] truncate px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 text-[#0B315B] shadow-xs backdrop-blur-xs">
              {sanitizeDisplay(categoryName)}
            </span>
          )}

          {/* Top-right Live / Featured Badge (only when enabled on course) */}
          {(course.isLive || course.isFeatured) && (
            <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#0B315B] text-[#D6A63D] shadow-xs">
              {course.isLive ? 'Live' : 'Featured'}
            </span>
          )}

          {/* Bottom-left Plan Duration Tag on Banner if available */}
          {pricing.hasPlans && pricing.durationLabel && (
            <span className="absolute bottom-3 left-3.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#0B315B]/85 text-white backdrop-blur-xs">
              {pricing.planName ? `${pricing.planName} • ` : ''}{pricing.durationLabel}
            </span>
          )}
        </div>

        {/* Card Body */}
        <div className="p-6 pb-4 space-y-3">
          <h3 className="text-lg sm:text-xl font-bold text-[#0B315B] group-hover:text-[#14559A] transition-colors leading-snug line-clamp-2">
            {sanitizeDisplay(course.title)}
          </h3>

          {summaryText && (
            <p className="text-xs sm:text-sm text-[#344054] leading-relaxed line-clamp-2">
              {sanitizeDisplay(summaryText)}
            </p>
          )}

          {/* Dynamic Instructor & Meta Row */}
          {(instructorName || modulesCount || durationLabel) && (
            <div className="pt-2 flex items-center justify-between gap-3 text-[11px] text-[#344054]">
              {instructorName ? (
                <span className="font-semibold text-[#0B315B] truncate">
                  By {sanitizeDisplay(instructorName)}
                </span>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2 shrink-0 font-bold text-[#14559A]">
                {modulesCount && <span>{modulesCount} Modules</span>}
                {modulesCount && durationLabel && <span className="text-slate-300">•</span>}
                {durationLabel && <span>{durationLabel}</span>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: Dynamic Plan / Price & CTA */}
      <div className="px-6 py-4 bg-[#F8FAFD] border-t border-[#0B315B]/8 flex items-center justify-between gap-3">
        <div>
          {pricing.isFree ? (
            <span className="text-base font-black text-[#0B315B]">Free Access</span>
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-black text-[#0B315B]">
                ₹{pricing.price.toLocaleString('en-IN')}
              </span>
              {pricing.originalPrice && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{pricing.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              {pricing.planCount > 1 && (
                <span className="text-[10px] font-bold text-[#14559A]">
                  +{pricing.planCount - 1} plans
                </span>
              )}
            </div>
          )}
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B315B] group-hover:text-[#14559A] transition-colors shrink-0">
          <span>Explore Course</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform group-hover:translate-x-0.5"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </Link>
  )
}

export default ProgramCourseCard
