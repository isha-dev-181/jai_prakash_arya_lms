import React from 'react'
import DivyamLogo from './DivyamLogo'

const IndustryChallengeSection = () => {
  const challenges = [
    {
      id: '01',
      title: 'The Retail-to-Corporate Lending Chasm',
      desc: 'Extended tenure in retail loans (home loans, auto loans) fails to build the complex financial analysis skills demanded by corporate credit desks.'
    },
    {
      id: '02',
      title: 'Back-Office Credit Insulation',
      desc: 'Operations and documentation staff are isolated from live sanctioning decisions, borrower meetings, and credit committee debates.'
    },
    {
      id: '03',
      title: 'CMA Preparation & Interpretation Anxiety',
      desc: 'Uncertainty in constructing accurate Credit Monitoring Arrangement (CMA) models, balancing Nayak Committee turnover vs Tandon MPBF methods.'
    },
    {
      id: '04',
      title: 'Credit Appraisal Memo (CAM) Drafting Deficit',
      desc: 'Lack of exposure in drafting institutional credit notes, covenant structuring, and synthesizing balance sheet red flags into decisive memos.'
    },
    {
      id: '05',
      title: 'Corporate Credit Interview Apprehension',
      desc: 'Difficulty articulating practical lending judgement in competitive interviews for Relationship Manager (RM) or Credit Underwriting positions.'
    },
    {
      id: '06',
      title: 'Borrower & Lender Negotiation Friction',
      desc: 'Absence of battle-tested frameworks for conducting structured negotiations with corporate promoters, CFOs, and senior bank sanctioning authorities.'
    }
  ]

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-white relative overflow-hidden border-t border-slate-200/80">
      
      {/* Ambient background accents */}
      <div className="absolute top-10 right-1/4 w-80 h-80 bg-rose-50/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/4 w-80 h-80 bg-blue-50/50 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold uppercase tracking-widest shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span>Breaking Career Stagnation</span>
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            A Recognised Industry Challenge
          </h2>

          <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
            Across the banking and finance sector, a consistent pattern limits career progression for otherwise capable professionals. This programme is designed to systematically eliminate these obstacles.
          </p>
        </div>

        {/* 6 Challenges Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mb-10 sm:mb-12">
          {challenges.map((item) => (
            <div 
              key={item.id}
              className="bg-slate-50/80 border border-slate-200/90 hover:border-slate-300 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all duration-300 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-mono">
                    OBSTACLE {item.id}
                  </span>
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-rose-500 border border-rose-100">
                    !
                  </div>
                </div>

                <h3 className="font-inter text-base sm:text-lg font-bold text-slate-900 group-hover:text-accent transition-colors leading-snug">
                  {item.title}
                </h3>

                <p className="font-inter text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {item.desc}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Targeted for Resolution in Batch
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* The Resolution Callout Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-900 via-accent to-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg border border-blue-800">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-bold uppercase tracking-wider">
              <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
              <span>The Practitioner Solution</span>
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-white">
              Bridging Theory to Front-Line Credit Execution
            </h4>
            <p className="text-xs sm:text-sm text-slate-200 font-normal max-w-2xl leading-relaxed">
              Our curriculum is structured to address each of these points directly through documented corporate case studies, actual sanction files, and applied desk simulations.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
              className="px-6 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer text-center"
            >
              Discuss Your Career Goals →
            </button>
          </div>
        </div>

      </div>
    </section>
  )
}

export default IndustryChallengeSection
