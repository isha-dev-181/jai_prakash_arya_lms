import React from 'react'
import sanitizeDisplay from '../utils/textSanitize'
import { API_BASE } from '../utils/apiBase'

const stripHtml = (val) => {
  if (!val) return ''
  return String(val).replace(/<[^>]*>/g, '').replace(/&nbsp;|\u00A0/g, ' ').trim()
}

const resolveMediaUrl = (path) => {
  if (!path || typeof path !== 'string') return ''
  const trimmed = path.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/images/')) {
    return trimmed
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  if (normalized.startsWith('/uploads/')) return `${API_BASE}${normalized}`
  const imgBase = (import.meta.env.VITE_IMAGE_URL || `${API_BASE}/uploads`).replace(/\/+$/, '')
  return `${imgBase}${normalized}`
}

const renderEditorBlocks = (doc) => {
  if (!doc) return null
  if (typeof doc === 'string') {
    const clean = stripHtml(doc)
    return clean ? <p className="text-sm sm:text-base text-[#344054] leading-relaxed">{sanitizeDisplay(clean)}</p> : null
  }
  const blocks = Array.isArray(doc.blocks) ? doc.blocks : []
  if (blocks.length === 0) return null

  return (
    <div className="space-y-3">
      {blocks.map((block, idx) => {
        if (block.type === 'header') {
          return (
            <h3 key={idx} className="text-lg sm:text-xl font-bold text-[#0B315B] pt-2">
              {sanitizeDisplay(stripHtml(block.data?.text))}
            </h3>
          )
        }
        if (block.type === 'list' && Array.isArray(block.data?.items)) {
          return (
            <ul key={idx} className="space-y-2 pl-1">
              {block.data.items.map((item, i) => {
                const text = typeof item === 'string' ? item : item?.content || ''
                return (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#344054]">
                    <span className="w-2 h-2 rounded-full bg-[#D6A63D] shrink-0 mt-2" />
                    <span>{sanitizeDisplay(stripHtml(text))}</span>
                  </li>
                )
              })}
            </ul>
          )
        }
        const text = stripHtml(block.data?.text)
        if (!text) return null
        return (
          <p key={idx} className="text-sm sm:text-base text-[#344054] leading-relaxed">
            {sanitizeDisplay(text)}
          </p>
        )
      })}
    </div>
  )
}

const OverviewBlock = ({ data }) => {
  const images = Array.isArray(data?.images) ? data.images.filter(Boolean) : []
  return (
    <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-xs space-y-5">
      <div className="space-y-1.5">
        {data?.subtitle && (
          <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">
            {sanitizeDisplay(data.subtitle)}
          </span>
        )}
        <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">
          {sanitizeDisplay(data?.title || 'Program Overview')}
        </h2>
      </div>
      {renderEditorBlocks(data?.description)}
      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {images.map((img, i) => (
            <div key={i} className="rounded-2xl overflow-hidden border border-[#0B315B]/10 aspect-[16/10] bg-[#F3F6FB]">
              <img src={resolveMediaUrl(img)} alt={`Overview ${i + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

const ComparisonBlock = ({ data }) => {
  const leftPoints = (data?.leftPoints || []).filter((p) => p && p.trim())
  const rightPoints = (data?.rightPoints || []).filter((p) => p && p.trim())
  return (
    <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Why This Approach</span>
        <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">
          {sanitizeDisplay(data?.title || 'Traditional Learning vs. Guided Mentoring')}
        </h2>
      </div>
      {renderEditorBlocks(data?.content || data?.description)}
      {(leftPoints.length > 0 || rightPoints.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#F8FAFD] border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-[#344054]">
              {sanitizeDisplay(data?.leftTitle || 'Traditional Approach')}
            </h3>
            <ul className="space-y-2.5">
              {leftPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#344054]">
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">✕</span>
                  <span>{sanitizeDisplay(pt)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#EEF4FC] border border-[#14559A]/25 rounded-2xl p-6 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-[#0B315B]">
              {sanitizeDisplay(data?.rightTitle || 'Our Structured Program')}
            </h3>
            <ul className="space-y-2.5">
              {rightPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#0B315B] font-medium">
                  <span className="w-5 h-5 rounded-full bg-[#0B315B] text-[#D6A63D] flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">✓</span>
                  <span>{sanitizeDisplay(pt)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  )
}

const BenefitsBlock = ({ data }) => {
  const points = (data?.points || []).filter((p) => p && p.trim())
  return (
    <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Key Advantages</span>
        <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">
          {sanitizeDisplay(data?.title || 'What You Will Gain')}
        </h2>
      </div>
      {renderEditorBlocks(data?.content)}
      {points.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {points.map((pt, i) => (
            <div key={i} className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-5 flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#0B315B] text-[#D6A63D] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="text-sm text-[#0B315B] font-medium leading-relaxed">{sanitizeDisplay(pt)}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

const FrameworkBlock = ({ data }) => (
  <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-xs space-y-5">
    <div className="space-y-1.5">
      {data?.subtitle && (
        <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">
          {sanitizeDisplay(data.subtitle)}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">
        {sanitizeDisplay(data?.title || 'Mentoring Framework')}
      </h2>
    </div>
    {renderEditorBlocks(data?.description)}
  </section>
)

const SolutionBlock = ({ data }) => {
  const points = (data?.points || []).filter((p) => p && p.trim())
  const outcomePoints = (data?.outcomePoints || []).filter((p) => p && p.trim())
  return (
    <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Practical Transformation</span>
        <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">
          {sanitizeDisplay(data?.title || 'Structured Solution & Outcomes')}
        </h2>
      </div>
      {renderEditorBlocks(data?.content)}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {points.length > 0 && (
          <div className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0B315B]">
              {sanitizeDisplay(data?.solutionTitle || 'How This Program Helps')}
            </h3>
            <ul className="space-y-2.5">
              {points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#344054]">
                  <span className="w-2 h-2 rounded-full bg-[#14559A] shrink-0 mt-2" />
                  <span>{sanitizeDisplay(pt)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {(outcomePoints.length > 0 || data?.outcomeTitle) && (
          <div className="bg-[#FDF7E7]/60 border border-[#D6A63D]/30 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0B315B]">
              {sanitizeDisplay(data?.outcomeTitle || 'Measurable Outcomes')}
            </h3>
            {renderEditorBlocks(data?.outcomeDescription)}
            <ul className="space-y-2.5">
              {outcomePoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#0B315B] font-medium">
                  <span className="w-5 h-5 rounded-full bg-[#0B315B] text-[#D6A63D] flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">✓</span>
                  <span>{sanitizeDisplay(pt)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}

const GuaranteeBlock = () => (
  <section className="bg-gradient-to-r from-[#0B315B] to-[#14559A] text-white rounded-3xl p-6 sm:p-10 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
    <div className="space-y-2 max-w-2xl">
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-white/10 text-[#D6A63D]">
        Mentoring Commitment
      </span>
      <h2 className="text-2xl sm:text-3xl font-black">
        Guided Every Step With Structured Clarity
      </h2>
      <p className="text-sm sm:text-base text-white/85 leading-relaxed">
        Every program includes practical exercises, structured module progression, and direct academic &amp; personal development frameworks crafted by Dr. Jai Prakash Arya.
      </p>
    </div>
    <div className="w-16 h-16 rounded-2xl bg-white/10 border border-[#D6A63D]/40 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
        <path d="M12 2l7 4v6c0 5-3.5 9.2-7 10-3.5-.8-7-5-7-10V6l7-4z" className="stroke-[#D6A63D]" strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 12l2 2 4-4" className="stroke-white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </section>
)

const SECTION_COMPONENTS = {
  overview: OverviewBlock,
  comparison: ComparisonBlock,
  benefits: BenefitsBlock,
  framework: FrameworkBlock,
  solution: SolutionBlock,
  guarantee: GuaranteeBlock
}

const CourseLandingSections = ({ sections }) => {
  if (!Array.isArray(sections) || sections.length === 0) return null

  const visibleSections = [...sections]
    .filter((s) => s && s.data?.show !== false)
    .sort((a, b) => (a.order ?? a.sortOrder ?? 0) - (b.order ?? b.sortOrder ?? 0))

  if (visibleSections.length === 0) return null

  return (
    <div className="space-y-8">
      {visibleSections.map((section, idx) => {
        const Component = SECTION_COMPONENTS[section.type]
        if (!Component) return null
        return <Component key={section.id || `${section.type}-${idx}`} data={section.data || {}} />
      })}
    </div>
  )
}

export default CourseLandingSections
