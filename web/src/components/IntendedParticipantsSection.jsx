import React from 'react'
import DivyamLogo from './DivyamLogo'

const IntendedParticipantsSection = () => {
  const personas = [
    {
      id: '01',
      title: 'Retail & Branch Bankers',
      tag: 'Career Transition',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v4M12 14v4M16 14v4" />
        </svg>
      ),
      description: 'Home loan, auto loan, and retail banking officers seeking to transition into high-growth Corporate Lending & Credit Underwriting desks.',
      highlight: 'Moves from retail ticketing to multi-crore corporate sanctions'
    },
    {
      id: '02',
      title: 'Back-Office & Operations Staff',
      tag: 'Front-Line Elevation',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      ),
      description: 'Banking and NBFC executives currently handling documentation, compliance, or back-office tasks seeking active client-facing credit roles.',
      highlight: 'Builds end-to-end proposal structuring & appraisal memo expertise'
    },
    {
      id: '03',
      title: 'Chartered Accountants & MBAs',
      tag: 'Domain Specialization',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      ),
      description: 'Fresh CAs, CMAs, CFA candidates, and MBA Finance graduates aiming to crack competitive interviews in Corporate Banking and Credit Analysis.',
      highlight: 'Direct interview preparation with real credit desk interview frameworks'
    },
    {
      id: '04',
      title: 'Treasury & Finance Managers',
      tag: 'Corporate Leadership',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      description: 'Corporate finance teams responsible for managing banking relationships, preparing CMA projections, and negotiating credit sanction terms.',
      highlight: 'Masters MPBF vs DP mechanics and optimal loan limit structuring'
    },
    {
      id: '05',
      title: 'Independent Advisors & DSAs',
      tag: 'Practice Expansion',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      ),
      description: 'Financial consultants and advisors looking to expand their advisory practice from retail products to lucrative corporate debt syndication.',
      highlight: 'Access to institutional CAM templates, teasers & valuation models'
    },
    {
      id: '06',
      title: 'Aspiring Credit Analysts',
      tag: 'Foundational Mastery',
      icon: (
        <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
      description: 'Any finance professional with a genuine ambition to build high-earning, institutional expertise in corporate loan analysis and risk evaluation.',
      highlight: 'Taught directly by CA Arpit Suresh Kabra (₹15,000+ Cr transaction track record)'
    }
  ]

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl pointer-events-none" />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-accent text-[11px] font-bold uppercase tracking-widest shadow-2xs">
            <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
            <span>Tailored For Your Career Stage</span>
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Intended Participants
          </h2>

          <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
            This practitioner-led programme is purposefully engineered for professionals seeking to break into or accelerate within Corporate Lending & Credit Underwriting roles.
          </p>
        </div>

        {/* Persona Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {personas.map((persona) => (
            <div
              key={persona.id}
              className="bg-white border border-slate-200/90 hover:border-accent/50 rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="space-y-3.5">
                {/* Header: Icon & Tag */}
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-colors duration-300 shadow-2xs">
                    {persona.icon}
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200/80">
                    {persona.tag}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="font-inter text-base sm:text-lg font-bold text-slate-900 group-hover:text-accent transition-colors leading-snug">
                  {persona.title}
                </h3>

                <p className="font-inter text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {persona.description}
                </p>
              </div>

              {/* Bottom Value Highlight */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                <span className="text-[11px] font-semibold text-slate-800 leading-tight">
                  {persona.highlight}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default IntendedParticipantsSection
