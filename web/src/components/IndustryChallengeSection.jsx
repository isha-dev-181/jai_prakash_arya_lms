import React from 'react'

const STEPS = [
  {
    id: '01',
    title: 'Self-Awareness & Clarity',
    desc: 'Identify personal strengths, core values, and aspirations before setting long-term academic or career targets.'
  },
  {
    id: '02',
    title: 'Goal Setting & Direction',
    desc: 'Translate broad ambitions into realistic short-term and long-term milestones with clear accountability.'
  },
  {
    id: '03',
    title: 'Confidence & Growth Mindset',
    desc: 'Replace hesitation and self-doubt with constructive self-talk, resilience, and steady self-belief.'
  },
  {
    id: '04',
    title: 'Discipline & Positive Habits',
    desc: 'Build sustainable daily routines, manage distractions, and stay consistent even when motivation dips.'
  },
  {
    id: '05',
    title: 'Communication & Leadership',
    desc: 'Develop active listening, public speaking confidence, teamwork, and responsible decision-making.'
  },
  {
    id: '06',
    title: 'Personal Action Roadmap',
    desc: 'Leave every program with a practical, measurable roadmap tailored to your education, career, and civic goals.'
  }
]

const IndustryChallengeSection = () => {
  return (
    <section className="py-16 sm:py-20 md:py-24 bg-[#F3F6FB] relative overflow-hidden border-t border-[#0B315B]/10 font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-12">
        
        {/* Top Row: Heading + Visual Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-white text-[#0B315B] border border-[#0B315B]/15 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#D6A63D]" />
              The Mentoring Method
            </span>

            <h2 className="text-3xl sm:text-4xl font-black text-[#0B315B] tracking-tight leading-tight">
              A Practical Six-Stage{' '}
              <span className="text-[#14559A]">Growth Framework</span>
            </h2>

            <p className="text-sm sm:text-base text-[#344054] leading-relaxed max-w-2xl">
              Dr. Jai Prakash Arya&apos;s mentoring methodology blends academic rigour with grassroots youth development practice—guiding learners step-by-step from uncertainty to purposeful leadership.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white aspect-[16/10]">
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
              className="bg-white border border-[#0B315B]/10 hover:border-[#D6A63D] rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black px-3 py-1 rounded-full bg-[#0B315B] text-[#D6A63D] font-mono">
                    STAGE {item.id}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#D6A63D]/60 group-hover:bg-[#D6A63D] transition-colors" />
                </div>

                <h3 className="text-base sm:text-lg font-bold text-[#0B315B] group-hover:text-[#14559A] transition-colors leading-snug">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default IndustryChallengeSection
