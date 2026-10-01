import React from 'react'
import DivyamLogo from './DivyamLogo'

const WhyUsSection = () => {
  const principles = [
    {
      num: '01',
      title: 'Practitioner-Delivered Instruction',
      desc: 'Taught exclusively by a Qualified Chartered Accountant & former banker with over Rs. 15,000 crore in verified corporate loan execution experience.'
    },
    {
      num: '02',
      title: 'Real Sanction Case Studies',
      desc: 'Curriculum structured around actual bank files—examining approved and declined/rejected loan proposals in granular detail.'
    },
    {
      num: '03',
      title: 'Institutional Credit Toolkits',
      desc: 'Structured Excel assessment templates, CMA calculation models, and MPBF frameworks identical to those used inside credit committees.'
    },
    {
      num: '04',
      title: 'Interactive Live Cohorts',
      desc: 'Small batch sizes designed for deep personal interaction, direct doubt clearing, and personalized career mentoring.'
    },
    {
      num: '05',
      title: 'Direct Career Transition Focus',
      desc: 'Specifically structured for professionals transitioning from retail lending, operations, or academic backgrounds into Corporate Banking roles.'
    }
  ]

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
      
      {/* Background glow */}
      <div className="absolute top-0 left-1/3 w-80 h-80 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-accent text-[11px] font-bold uppercase tracking-widest shadow-2xs">
            <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
            <span>The Divyam Advantage</span>
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Why Professionals Choose Divyam Fincap Services
          </h2>

          <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed max-w-3xl font-normal">
            Our training is built on a straightforward premise: professionals who succeed in Corporate Loan and Credit Analysis roles are those who apply sound judgement under real market conditions, not simply recall definitions.
          </p>
        </div>

        {/* 5 Principles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {principles.map((item, idx) => (
            <div
              key={idx}
              className={`bg-white border border-slate-200/90 hover:border-accent/50 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 group ${
                idx === 4 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-2xl bg-accent text-white flex items-center justify-center font-inter text-xs font-black shadow-2xs group-hover:scale-105 transition-transform">
                    {item.num}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Core Principle
                  </span>
                </div>

                <h3 className="font-inter text-base sm:text-lg font-bold text-slate-900 group-hover:text-accent transition-colors leading-snug">
                  {item.title}
                </h3>

                <p className="font-inter text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {item.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-[11px] font-semibold text-slate-700">
                  Documented Bank Experience
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default WhyUsSection
