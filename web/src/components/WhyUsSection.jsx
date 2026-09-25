import React from 'react'
import { Link } from 'react-router-dom'
import DivyamLogo from './DivyamLogo'

const WhyUsSection = () => {
  const whyPoints = [
    {
      number: '01',
      title: 'Goal-Centric Structuring',
      desc: 'Every advisory mandate is designed around your financial milestones rather than off-the-shelf templates.',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
    },
    {
      number: '02',
      title: 'Rigorous Compliance',
      desc: 'Adherence to regulatory frameworks ensuring security, tax optimization, and long-term peace of mind.',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      )
    },
    {
      number: '03',
      title: 'Bespoke Capital Solutions',
      desc: 'Direct access to premier debt & structured credit avenues to power seamless business acceleration.',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      )
    },
    {
      number: '04',
      title: 'Continuous Growth Stewardship',
      desc: 'We stay actively engaged past transaction closure to steward lasting enterprise and family wealth.',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="m4.93 4.93 4.24 4.24" />
          <path d="m14.83 9.17 4.24-4.24" />
          <path d="m14.83 14.83 4.24 4.24" />
          <path d="m9.17 14.83-4.24 4.24" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      )
    }
  ]

  return (
    <section className="py-14 sm:py-20 md:py-28 bg-white relative overflow-hidden border-t border-slate-200/80">
      
      {/* Ambient background glows */}
      <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-blue-50/70 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-sky-50/70 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          
          {/* ── Left Column: Content & Structured Value Points ── */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            
            {/* Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-[10px] sm:text-xs font-bold uppercase tracking-widest shadow-2xs">
              <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
              <span>Our Core Philosophy</span>
            </div>

            {/* Master Heading */}
            <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.18]">
              Where Institutional Pedigree Meets Boutique Level of Care
            </h2>

            {/* Narrative Description */}
            <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
              With over 15+ years of experience in the Finance and Treasury domain, we bring institutional-level expertise combined with a relationship-driven approach, ensuring that every solution is aligned with client objectives and dynamic market realities.
            </p>

            <p className="font-inter text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              Our approach is rooted in understanding your unique goals. Whether you are seeking a complex loan product, looking to grow your wealth through strategic investments, or need a virtual CFO to guide your scale-up journey, our team provides actionable advisory with relentless focus on outcomes.
            </p>

            {/* 4 Structured Value Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 pt-1">
              {whyPoints.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50/90 hover:bg-white border border-slate-200/80 hover:border-accent/40 rounded-2xl p-4 sm:p-4.5 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col space-y-1.5 sm:space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                      {item.icon}
                    </div>
                    <span className="font-inter text-xs font-black text-slate-300 group-hover:text-accent transition-colors">
                      {item.number}
                    </span>
                  </div>
                  <h4 className="font-inter text-xs sm:text-sm font-bold text-slate-900 group-hover:text-accent transition-colors">
                    {item.title}
                  </h4>
                  <p className="font-inter text-[11px] sm:text-xs text-slate-600 leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 sm:pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
                className="bg-accent hover:bg-[#002554] text-white font-bold px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-inter text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2.5"
              >
                <span>Book Strategic Consultation</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>

              <Link
                to="/about"
                className="px-6 py-3 sm:py-3.5 rounded-full font-inter text-xs font-bold uppercase tracking-wider border border-slate-300 text-slate-800 bg-white hover:bg-slate-50 hover:border-slate-400 active:scale-95 transition-all shadow-2xs text-center"
              >
                Read About Us →
              </Link>
            </div>

          </div>

          {/* ── Right Column: Circular Image with Blue Border Ring ── */}
          <div className="lg:col-span-5 flex items-center justify-center relative mt-4 lg:mt-0">
            
            {/* Ambient Background Blur Orb */}
            <div className="absolute w-[260px] sm:w-[340px] md:w-[380px] h-[260px] sm:h-[340px] md:h-[380px] bg-gradient-to-tr from-blue-200/50 via-sky-100/40 to-transparent rounded-full blur-2xl pointer-events-none" />

            {/* Circular Image Container with Blue Border */}
            <div className="relative p-2.5 sm:p-4 rounded-full border-2 border-blue-200/80 bg-white/70 backdrop-blur-sm shadow-xl group">
              
              {/* Main Circular Frame with Deep Blue Border */}
              <div className="w-56 h-56 sm:w-72 sm:h-72 md:w-[340px] md:h-[340px] lg:w-[380px] lg:h-[380px] rounded-full overflow-hidden border-[3px] sm:border-[4px] border-[#003375] shadow-lg relative bg-slate-900">
                <img
                  src="/card_img/why-us-image.jpg"
                  alt="Why Partner With Divyam Fincap Services"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />

                {/* Subtle Inner Circular Specular Vignette */}
                <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/20 pointer-events-none" />
              </div>

            </div>

          </div>

        </div>
      </div>

    </section>
  )
}

export default WhyUsSection
