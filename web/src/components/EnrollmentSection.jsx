import React from 'react'
import { Link } from 'react-router-dom'

const EnrollmentSection = () => {
  return (
    <section className="py-14 sm:py-20 bg-white relative overflow-hidden border-t border-[#0B315B]/10 font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0B315B] via-[#103E73] to-[#071E38] p-8 sm:p-12 md:p-14 text-white shadow-2xl">
          {/* Subtle decorative glows */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#D6A63D]/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#14559A]/30 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-[#D6A63D]/20 text-[#D6A63D] border border-[#D6A63D]/40">
                Learn. Grow. Lead.
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">
                Begin Your Learning &amp; Leadership Journey Today
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Explore structured programs or schedule a personal mentoring session with Dr. Jai Prakash Arya to build confidence, clarity, and purposeful direction.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3.5 w-full lg:w-auto shrink-0">
              <Link
                to="/courses"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#D6A63D] hover:bg-[#c5962e] text-[#0B315B] font-bold text-xs sm:text-sm tracking-wide transition-all shadow-md whitespace-nowrap"
              >
                <span>Explore Programs</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Book a Mentoring Session</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default EnrollmentSection
