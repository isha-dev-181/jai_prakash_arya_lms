import React, { useEffect, useState } from 'react'

const VideoTestimonialSection = () => {
  const [testimonials, setTestimonials] = useState([])

  useEffect(() => {
    const baseUrl = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || ''
    if (!baseUrl) return
    fetch(`${baseUrl}/api/testimonials`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || data?.testimonials || []
        const verified = list.filter((item) => item && item.isApproved !== false && item.message)
        setTestimonials(verified)
      })
      .catch(() => {})
  }, [])

  if (testimonials.length === 0) {
    return null
  }

  return (
    <section className="py-16 sm:py-20 bg-white relative overflow-hidden border-t border-[#0B315B]/10 font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-10">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-[#F3F6FB] text-[#0B315B] border border-[#0B315B]/15">
            <span className="w-2 h-2 rounded-full bg-[#D6A63D]" />
            Student &amp; Mentee Reflections
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0B315B] tracking-tight">
            Voices of Growth &amp; Leadership
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.slice(0, 6).map((item, idx) => (
            <div
              key={item._id || idx}
              className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-3xl p-6 sm:p-7 shadow-2xs flex flex-col justify-between space-y-4"
            >
              <p className="text-sm text-[#344054] leading-relaxed italic">
                &ldquo;{item.message || item.content}&rdquo;
              </p>
              <div className="pt-3 border-t border-[#0B315B]/10">
                <p className="text-sm font-bold text-[#0B315B]">{item.name || item.author}</p>
                {item.designation && (
                  <p className="text-xs text-[#14559A] font-medium">{item.designation}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default VideoTestimonialSection
