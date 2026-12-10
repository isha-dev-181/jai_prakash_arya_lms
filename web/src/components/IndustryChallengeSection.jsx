import React from 'react'

const STEPS = [
  {
    id: '01',
    title: 'Self-Awareness & Clarity',
    desc: 'Identify personal strengths, core values, and aspirations before setting long-term academic or career targets.',
    iconBg: 'bg-[#EEF4FC] border-[#14559A]/15',
    cornerAccent: 'from-transparent via-transparent to-[#14559A]/10',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
        {/* Clean side-profile head */}
        <path
          d="M8.5 20.5v-2.1c0-.6-.3-1.2-.8-1.5A6.6 6.6 0 014.5 11a6.8 6.8 0 016.8-6.8c3.3 0 6.1 2.3 6.7 5.5l1.1 2.3c.3.6-.1 1.3-.8 1.3h-1.1v1.8a2 2 0 01-2 2h-2.1v3.4"
          className="stroke-[#0B315B]"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner clarity spark / star */}
        <path
          d="M11 7.8l.85 2.15L14 10.8l-2.15.85L11 13.8l-.85-2.15L8 10.8l2.15-.85L11 7.8z"
          className="stroke-[#D6A63D] fill-[#D6A63D]/30"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Subtle clarity rays */}
        <path
          d="M16.5 4.2l1-1M18.8 6.5l1.3-.4"
          className="stroke-[#14559A]"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    )
  },
  {
    id: '02',
    title: 'Goal Setting & Direction',
    desc: 'Translate broad ambitions into realistic short-term and long-term milestones with clear accountability.',
    iconBg: 'bg-[#FDF7E7] border-[#D6A63D]/25',
    cornerAccent: 'from-transparent via-transparent to-[#D6A63D]/15',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
        <circle cx="12" cy="12" r="8.5" className="stroke-[#0B315B]" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4.8" className="stroke-[#14559A]" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="1.6" className="fill-[#D6A63D]" />
        <path
          d="M15.5 8.5L20 4m0 0h-3.2M20 4v3.2"
          className="stroke-[#D6A63D]"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  },
  {
    id: '03',
    title: 'Confidence & Growth Mindset',
    desc: 'Replace hesitation and self-doubt with constructive self-talk, resilience, and steady self-belief.',
    iconBg: 'bg-[#EEF2FF] border-[#14559A]/15',
    cornerAccent: 'from-transparent via-transparent to-[#4F46E5]/10',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
        <path
          d="M4 20h16"
          className="stroke-[#0B315B]"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect x="5.5" y="14" width="3" height="6" rx="0.8" className="stroke-[#0B315B] fill-[#0B315B]/10" strokeWidth="1.7" />
        <rect x="10.5" y="10.5" width="3" height="9.5" rx="0.8" className="stroke-[#14559A] fill-[#14559A]/15" strokeWidth="1.7" />
        <rect x="15.5" y="7" width="3" height="13" rx="0.8" className="stroke-[#0B315B] fill-[#D6A63D]/25" strokeWidth="1.7" />
        <path
          d="M5 10.5l5.5-4.5 3 2L19 3.5m0 0h-3.2M19 3.5v3.2"
          className="stroke-[#D6A63D]"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  },
  {
    id: '04',
    title: 'Discipline & Positive Habits',
    desc: 'Build sustainable daily routines, manage distractions, and stay consistent even when motivation dips.',
    iconBg: 'bg-[#ECFDF5] border-[#0B315B]/12',
    cornerAccent: 'from-transparent via-transparent to-[#0D9488]/10',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
        <rect x="3.5" y="5" width="15" height="14.5" rx="2.5" className="stroke-[#0B315B]" strokeWidth="1.8" />
        <path d="M3.5 9.5h15M7.5 3.2v3M14.5 3.2v3" className="stroke-[#14559A]" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="17" cy="17" r="4.2" className="fill-white stroke-[#D6A63D]" strokeWidth="1.8" />
        <path
          d="M15.3 17l1.2 1.2 2.3-2.4"
          className="stroke-[#0B315B]"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  },
  {
    id: '05',
    title: 'Communication & Leadership',
    desc: 'Develop active listening, public speaking confidence, teamwork, and responsible decision-making.',
    iconBg: 'bg-[#EBF5FF] border-[#14559A]/15',
    cornerAccent: 'from-transparent via-transparent to-[#14559A]/12',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
        <circle cx="12" cy="7.5" r="3" className="stroke-[#0B315B] fill-[#D6A63D]/20" strokeWidth="1.8" />
        <path
          d="M6.8 19.5a5.2 5.2 0 0110.4 0"
          className="stroke-[#0B315B]"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="5.5" cy="10" r="2.2" className="stroke-[#14559A]" strokeWidth="1.7" />
        <path d="M2.5 18.5a3.5 3.5 0 015-3.1" className="stroke-[#14559A]" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="18.5" cy="10" r="2.2" className="stroke-[#14559A]" strokeWidth="1.7" />
        <path d="M21.5 18.5a3.5 3.5 0 00-5-3.1" className="stroke-[#14559A]" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: '06',
    title: 'Personal Action Roadmap',
    desc: 'Leave every program with a practical, measurable roadmap tailored to your education, career, and civic goals.',
    iconBg: 'bg-[#F3F0FF] border-[#14559A]/15',
    cornerAccent: 'from-transparent via-transparent to-[#6366F1]/10',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
        <path
          d="M3.5 20l6.2-9.5 3.8 5.2 2.5-3.5L20.5 20H3.5z"
          className="stroke-[#0B315B] fill-[#14559A]/10"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M12 13.5V4m0 0h5.5l-1.3 2.2 1.3 2.3H12"
          className="stroke-[#D6A63D] fill-[#D6A63D]/25"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
]

const StageBadge = ({ id }) => (
  <div className="relative inline-flex items-center">
    {/* Golden-yellow slanted accent tab peeking out on the right */}
    <span
      aria-hidden="true"
      className="absolute inset-y-0 -right-1.5 w-6 rounded-r-md bg-gradient-to-b from-[#F5C042] to-[#D6A63D] -skew-x-12 shadow-2xs"
    />
    {/* Main deep-blue pill with slanted right edge */}
    <span
      className="relative inline-flex items-center px-3.5 py-1 rounded-l-md rounded-r-sm bg-gradient-to-r from-[#0B315B] via-[#104480] to-[#14559A] text-white text-[11px] font-extrabold tracking-wider uppercase shadow-xs"
      style={{ clipPath: 'polygon(0 0, 100% 0, calc(100% - 6px) 100%, 0 100%)' }}
    >
      <span className="pr-1.5">STAGE {id}</span>
    </span>
  </div>
)

const IndustryChallengeSection = () => {
  return (
    <section className="py-16 sm:py-20 md:py-24 bg-[#F3F6FB] relative overflow-hidden border-t border-[#0B315B]/10 font-inter">
      {/* Subtle ambient background accents */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#14559A]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#D6A63D]/8 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-12 relative z-10">

        {/* Top Row: Heading + Visual Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest bg-white text-[#0B315B] border border-[#0B315B]/15 shadow-2xs">
              <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-[#14559A]">
                <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                <path d="M6 11v4.5c2.5 2 9.5 2 12 0V11" stroke="#D6A63D" strokeWidth="2" strokeLinecap="round" />
              </svg>
              The Mentoring Method
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#0B315B] tracking-tight leading-tight">
              A Practical Six-Stage{' '}
              <span className="relative inline-block text-[#14559A]">
                Growth Framework
                <svg
                  viewBox="0 0 260 14"
                  fill="none"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 w-full h-3 pointer-events-none"
                >
                  <path
                    d="M2 10.5C68 3.5 186 2.5 258 9.5"
                    stroke="#D6A63D"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#344054] leading-relaxed max-w-2xl pt-1">
              Dr. Jai Prakash Arya&apos;s mentoring methodology blends academic rigour with grassroots youth development practice—guiding learners step-by-step from uncertainty to purposeful leadership.
            </p>
          </div>

          <div className="lg:col-span-5 relative pt-2 lg:pt-0">
            {/* Decorative organic blue backdrop & dot grid */}
            <div className="hidden sm:block absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#14559A]/18 via-[#0B315B]/10 to-[#D6A63D]/20 -rotate-2 pointer-events-none" />
            <div
              aria-hidden="true"
              className="hidden md:grid grid-cols-4 gap-2 absolute -right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-35"
            >
              {Array.from({ length: 16 }).map((_, idx) => (
                <span key={idx} className="w-1.5 h-1.5 rounded-full bg-[#14559A]" />
              ))}
            </div>

            {/* Floating mentoring icon badge */}
            <div className="hidden sm:flex absolute -top-3 -left-3 z-20 w-13 h-13 rounded-full bg-white border border-[#0B315B]/10 shadow-lg items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
                <circle cx="12" cy="8" r="2.8" className="stroke-[#0B315B]" strokeWidth="1.8" />
                <path d="M7 18.5a5 5 0 0110 0" className="stroke-[#0B315B]" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="6" cy="10" r="2" className="stroke-[#14559A]" strokeWidth="1.6" />
                <circle cx="18" cy="10" r="2" className="stroke-[#14559A]" strokeWidth="1.6" />
                <path d="M4.5 5.5l1.5 1.2M19.5 5.5L18 6.7" className="stroke-[#D6A63D]" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>

            <div className="relative z-10 rounded-3xl overflow-hidden shadow-xl border-4 border-white aspect-[16/10] bg-white">
              <img
                src="/images/mentoring-session.jpg"
                alt="One-on-one academic and career mentoring session"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 6-Stage Roadmap Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {STEPS.map((item) => (
            <div
              key={item.id}
              className="relative overflow-hidden bg-white border border-[#0B315B]/10 hover:border-[#D6A63D] rounded-3xl p-6 sm:p-7 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
            >
              {/* Subtle corner gradient accent */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.cornerAccent} opacity-80 group-hover:opacity-100 transition-opacity`}
              />

              <div className="relative z-10 flex items-start gap-4 sm:gap-5">
                {/* Left Themed Icon Box */}
                <div
                  className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl border flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-300 ${item.iconBg}`}
                >
                  {item.icon}
                </div>

                {/* Right Content: Stage Badge + Title + Description */}
                <div className="space-y-2.5 flex-1 min-w-0">
                  <StageBadge id={item.id} />

                  <h3 className="text-base sm:text-lg font-bold text-[#0B315B] group-hover:text-[#14559A] transition-colors leading-snug pt-0.5">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default IndustryChallengeSection
