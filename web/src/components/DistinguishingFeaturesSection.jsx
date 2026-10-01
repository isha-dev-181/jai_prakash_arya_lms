import React from 'react'
import DivyamLogo from './DivyamLogo'

const DistinguishingFeaturesSection = () => {
  const features = [
    {
      id: '01',
      title: '360° Multi-Perspective Practitioner Leadership',
      desc: 'Instruction delivered by CA Arpit Suresh Kabra with proven track record across all 3 sides of credit: as a Banker assessing loans, as an Advisor arranging loans, and as a Corporate Treasury Leader raising debt.',
      tag: 'Executive Instructor',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      )
    },
    {
      id: '02',
      title: 'Approved & Declined Case Study Pack',
      desc: 'Learn through documented, real-world corporate loan transactions. Deep-dive into approved proposals as well as rejected credit files to understand why sanctions fail.',
      tag: 'Real Bank Files',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      )
    },
    {
      id: '03',
      title: 'Applied Credit Judgement vs. Theory',
      desc: 'Develop rigorous credit underwriting instinct: selecting the optimal loan product (CC, OD, LC, BG, Term Loan, LAP, LRD) tailored to specific corporate working capital cycles.',
      tag: 'Decision Frameworks',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v18M3 12h18" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      )
    },
    {
      id: '04',
      title: 'Institutional Toolkits & Calculators',
      desc: 'Receive reusable Excel templates: CMA data models, MPBF calculators (Nayak & Tandon methods), DSCR models, CAM templates, and financial teaser formats for immediate professional use.',
      tag: 'Ready-to-Use Assets',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <line x1="3" y1="9" x2="21" y2="9" />
          <line x1="9" y1="21" x2="9" y2="9" />
        </svg>
      )
    },
    {
      id: '05',
      title: 'Inner Circle WhatsApp Community',
      desc: 'Direct lifetime networking access with fellow credit officers, banking managers, and CA Arpit Suresh Kabra to ask live transaction queries and discuss banking policy updates.',
      tag: 'Peer Network',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      )
    },
    {
      id: '06',
      title: '6 Months Full HD Recording Access',
      desc: 'Every live session is recorded in high definition and made available on your student dashboard for 6 months, enabling flexible revision and self-paced retention.',
      tag: 'Flexible Revision',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polygon points="10 8 16 12 10 16 10 8" />
        </svg>
      )
    }
  ]

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-accent text-[11px] font-bold uppercase tracking-widest shadow-2xs">
            <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
            <span>Unmatched Practitioner Rigor</span>
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            What Distinguishes This Programme
          </h2>

          <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
            Designed to simulate the exact assessment, structuring, and sanction workflows applied inside institutional credit desks.
          </p>
        </div>

        {/* 6 Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {features.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200/90 hover:border-accent/50 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-colors duration-300 shadow-2xs">
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200/80">
                    {item.tag}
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
                <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                <span className="text-[11px] font-semibold text-slate-700">
                  Included in Full Mastery Enrolment
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default DistinguishingFeaturesSection
