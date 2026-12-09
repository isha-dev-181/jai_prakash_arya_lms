import React from 'react'
import JPALogo from './JPALogo'

const IntendedParticipantsSection = () => {
  const personas = [
    {
      id: '01',
      title: 'College & University Students',
      tag: 'Academic Clarity',
      icon: (
        <svg className="w-5 h-5 text-[#0B315B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      ),
      description: 'Undergraduate and postgraduate students seeking clear academic direction, study discipline, and purposeful career planning.',
      highlight: 'Builds structured study habits and long-term academic focus'
    },
    {
      id: '02',
      title: 'Youth & Emerging Leaders',
      tag: 'Leadership Growth',
      icon: (
        <svg className="w-5 h-5 text-[#0B315B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ),
      description: 'Young individuals eager to build self-confidence, initiative, teamwork, and active participation in community leadership.',
      highlight: 'Rooted in 25+ years of youth development & NYKS experience'
    },
    {
      id: '03',
      title: 'Job Seekers & Career Starters',
      tag: 'Career Readiness',
      icon: (
        <svg className="w-5 h-5 text-[#0B315B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
      description: 'Graduates preparing for interviews, competitive exams, and early-career transitions who need confidence and communication polish.',
      highlight: 'Practical interview preparation and personal action roadmaps'
    },
    {
      id: '04',
      title: 'Aspiring Public Speakers',
      tag: 'Communication',
      icon: (
        <svg className="w-5 h-5 text-[#0B315B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          <line x1="12" y1="19" x2="12" y2="23" />
        </svg>
      ),
      description: 'Learners looking to overcome stage hesitation, structure persuasive presentations, and speak with clarity and poise.',
      highlight: 'Step-by-step delivery frameworks and audience engagement'
    },
    {
      id: '05',
      title: 'Civic-Minded Citizens',
      tag: 'Civic Awareness',
      icon: (
        <svg className="w-5 h-5 text-[#0B315B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      ),
      description: 'Students of Political Science and citizens keen to understand constitutional values, governance, and public affairs.',
      highlight: 'Taught by an Assistant Professor & PhD in Political Science'
    },
    {
      id: '06',
      title: 'Working Professionals',
      tag: 'Personal Mastery',
      icon: (
        <svg className="w-5 h-5 text-[#0B315B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      description: 'Professionals seeking stronger decision-making, resilience under pressure, and leadership effectiveness.',
      highlight: 'Actionable mentoring tailored to real-life responsibilities'
    }
  ]

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-[#F3F6FB] relative overflow-hidden border-t border-[#0B315B]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#0B315B]/15 text-[#0B315B] text-[11px] font-bold uppercase tracking-widest shadow-2xs">
            <JPALogo size="w-4 h-4" rounded="rounded-xs" />
            <span>Who Should Join?</span>
          </div>
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-[#0B315B] tracking-tight leading-tight">
            Built for Learners Ready to Grow &amp; Lead
          </h2>
          <p className="font-inter text-xs sm:text-sm md:text-base text-[#344054] leading-relaxed font-normal">
            Whether you are charting your academic path, building personal confidence, or stepping into leadership, these programmes meet you where you are.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {personas.map((persona) => (
            <div
              key={persona.id}
              className="bg-white border border-[#0B315B]/10 hover:border-[#D6A63D] rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-[#F3F6FB] border border-[#0B315B]/10 flex items-center justify-center">
                    {persona.icon}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F3F6FB] text-[#14559A]">
                    {persona.tag}
                  </span>
                </div>
                <h3 className="font-inter text-base sm:text-lg font-bold text-[#0B315B] group-hover:text-[#14559A] transition-colors">
                  {persona.title}
                </h3>
                <p className="font-inter text-xs sm:text-sm text-[#344054] leading-relaxed">
                  {persona.description}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-[11px] font-semibold text-[#14559A]">
                {persona.highlight}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default IntendedParticipantsSection
