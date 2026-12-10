import { API_BASE } from './apiBase'

const LOCAL_PUBLIC_PREFIXES = ['/images/', '/courses/', '/card_img/', '/dr.prakash/', '/icons/']

/**
 * Resolve a course banner/thumbnail path to a browser-loadable URL.
 * Prioritizes admin-configured banner/cover/thumbnail fields.
 */
export function resolveCourseImage(course, fallback = '') {
  if (!course) return fallback
  const imgPath =
    course.featuredImageBanner ||
    course.coverImage ||
    course.thumbnail ||
    course.verticalCarouselImage

  if (!imgPath || typeof imgPath !== 'string') return fallback
  const trimmed = imgPath.trim()
  if (!trimmed) return fallback

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed
  }

  if (LOCAL_PUBLIC_PREFIXES.some((prefix) => trimmed.startsWith(prefix))) {
    return trimmed
  }

  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  if (normalized.startsWith('/uploads/')) {
    return `${API_BASE}${normalized}`
  }

  const imageBase = (import.meta.env.VITE_IMAGE_URL || `${API_BASE}/uploads`).replace(/\/+$/, '')
  return `${imageBase}${normalized}`
}

const toPositiveNumber = (val) => {
  if (val === null || val === undefined || val === '') return null
  if (typeof val === 'object' && val.$numberDecimal !== undefined) {
    const n = parseFloat(val.$numberDecimal)
    return Number.isFinite(n) && n > 0 ? n : null
  }
  const n = parseFloat(val)
  return Number.isFinite(n) && n > 0 ? n : null
}

/**
 * Return active plans sorted by effective price (lowest first).
 */
export function getActivePlans(course) {
  if (!course || !Array.isArray(course.plans)) return []
  return course.plans
    .filter((p) => !p.status || p.status === 'active')
    .map((p) => {
      const regular = toPositiveNumber(p.price) || 0
      const sale = toPositiveNumber(p.salePrice)
      const hasSale = sale !== null && sale < regular
      const effective = hasSale ? sale : regular
      return {
        ...p,
        regularPrice: regular,
        effectivePrice: effective,
        hasSale,
        durationLabel: p.duration && p.durationType ? `${p.duration} ${p.durationType}${p.duration > 1 ? 's' : ''}` : ''
      }
    })
    .sort((a, b) => a.effectivePrice - b.effectivePrice)
}

/**
 * Compute pricing summary for a course card using active admin plans first,
 * falling back to course-level price/salePrice.
 */
export function getCoursePricingSummary(course) {
  const activePlans = getActivePlans(course)
  if (activePlans.length > 0) {
    const best = activePlans[0]
    return {
      hasPlans: true,
      planCount: activePlans.length,
      planName: best.name,
      durationLabel: best.durationLabel,
      price: best.effectivePrice,
      originalPrice: best.hasSale ? best.regularPrice : null,
      isFree: best.effectivePrice <= 0
    }
  }

  const regular = toPositiveNumber(course?.price) || 0
  const sale = toPositiveNumber(course?.salePrice) || toPositiveNumber(course?.discountPrice)
  const hasSale = sale !== null && regular > 0 && sale < regular
  const effective = hasSale ? sale : regular

  return {
    hasPlans: false,
    planCount: 0,
    planName: null,
    durationLabel: null,
    price: effective,
    originalPrice: hasSale ? regular : null,
    isFree: effective <= 0
  }
}

/**
 * Format duration (stored in minutes on Course model) into human-readable text.
 */
export function formatCourseDuration(duration) {
  if (!duration) return null
  if (typeof duration === 'string') return duration
  const mins = Number(duration)
  if (!Number.isFinite(mins) || mins <= 0) return null
  if (mins < 60) return `${mins} Mins`
  const hrs = Math.round((mins / 60) * 10) / 10
  return `${hrs} ${hrs === 1 ? 'Hour' : 'Hours'}`
}
