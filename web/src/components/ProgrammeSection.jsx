import React from 'react'
import { Link } from 'react-router-dom'

const PROGRAMS = [
  {
    slug: 'life-coaching-and-personal-growth',
    num: '01',
    tag: 'Personal Growth',
    title: 'Life Coaching & Personal Growth',
    desc: 'Build self-awareness, goal clarity, self-belief, daily discipline, and a structured personal action plan.',
    modules: '6 Modules',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <circle cx="12" cy="12" r="9" className="stroke-[#0B315B]" strokeWidth="2" />
        <path d="M12 7v5l3 3" className="stroke-[#D6A63D]" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    slug: 'career-development-and-academic-guidance',
    num: '02',
    tag: 'Career Clarity',
    title: 'Career Development & Academic Guidance',
    desc: 'Identify strengths, explore career paths, plan academic milestones, and prepare with confidence for interviews.',
    modules: '6 Modules',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" className="stroke-[#0B315B]" strokeWidth="2" strokeLinejoin="round" />
        <path d="M6 11v5c2.5 2.5 9.5 2.5 12 0v-5" className="stroke-[#D6A63D]" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    slug: 'youth-development-and-personality-development',
    num: '03',
    tag: 'Youth Empowerment',
    title: 'Youth & Personality Development',
    desc: 'Cultivate self-confidence, personal identity, positive habits, teamwork, and active community participation.',
    modules: '6 Modules',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" className="stroke-[#0B315B]" strokeWidth="2" strokeLinecap="round" />
        <circle cx="9" cy="7" r="4" className="stroke-[#0B315B]" strokeWidth="2" />
        <path d="M20 8v6M17 11h6" className="stroke-[#D6A63D]" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    slug: 'leadership-and-confidence-building',
    num: '04',
    tag: 'Leadership',
    title: 'Leadership & Confidence Building',
    desc: 'Master decision-making, team collaboration, conflict resolution, and develop an authentic leadership roadmap.',
    modules: '6 Modules',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" className="stroke-[#D6A63D] fill-[#D6A63D]/15" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    )
  },
  {
    slug: 'communication-and-public-speaking',
    num: '05',
    tag: 'Communication',
    title: 'Communication & Public Speaking',
    desc: 'Strengthen verbal & non-verbal presence, presentation structure, stage poise, and audience engagement.',
    modules: '6 Modules',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <path d="M12 2a3 3 0 00-3 3v7a3 3 0 006 0V5a3 3 0 00-3-3z" className="stroke-[#0B315B]" strokeWidth="2" />
        <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v3" className="stroke-[#D6A63D]" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    slug: 'political-science-and-civic-awareness',
    num: '06',
    tag: 'Civic Awareness',
    title: 'Political Science & Civic Awareness',
    desc: 'Explore democracy, constitutional values, political institutions, critical thinking, and civic responsibility.',
    modules: '6 Modules',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
        <path d="M3 21h18M4 10h16M12 3l8 5H4l8-5z" className="stroke-[#0B315B]" strokeWidth="2" strokeLinejoin="round" />
        <path d="M7 10v8M12 10v8M17 10v8" className="stroke-[#D6A63D]" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }
]

const ProgrammeSection = () => {
  return (
    <section className="py-16 sm:py-20 md:py-24 bg-[#F3F6FB] relative overflow-hidden font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-12">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-white text-[#0B315B] border border-[#0B315B]/15 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#D6A63D]" />
              Explore Learning Programs
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0B315B] tracking-tight leading-tight">
              Structured Tracks to{' '}
              <span className="text-[#14559A]">Learn, Grow &amp; Lead</span>
            </h2>
            <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
              Practical, module-based programs crafted from 25+ years of higher education, institutional leadership, and national youth development.
            </p>
          </div>

          <Link
            to="/courses"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white text-xs sm:text-sm font-bold tracking-wide transition-all shadow-xs shrink-0 self-start lg:self-auto"
          >
            <span>View All 7 Programs</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* 6 Program Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROGRAMS.map((prog) => (
            <Link
              key={prog.num}
              to={`/course-detail/${prog.slug}`}
              className="group bg-white rounded-3xl p-6 sm:p-7 border border-[#0B315B]/10 hover:border-[#D6A63D] shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-[#F3F6FB] border border-[#0B315B]/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {prog.icon}
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#F3F6FB] text-[#14559A]">
                    {prog.tag}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#0B315B] group-hover:text-[#14559A] transition-colors leading-snug">
                  {prog.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">
                  {prog.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                <span className="text-[#0B315B]/70">{prog.modules} • Draft Outline</span>
                <span className="text-[#14559A] group-hover:text-[#D6A63D] inline-flex items-center gap-1 transition-colors">
                  Explore
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  )
}

export default ProgrammeSection
