import React from 'react'
import JPALogo from './JPALogo'

const DistinguishingFeaturesSection = () => {
  const features = [
    {
      id: '01',
      title: 'Higher Education & Institutional Leadership',
      desc: 'Decades of service as Assistant Professor, Lecturer, and Officiating Principal guiding thousands of students across Uttarakhand.',
      tag: 'Academic Leadership',
    },
    {
      id: '02',
      title: 'National Youth Development Experience',
      desc: 'Served as District Youth Coordinator with Nehru Yuva Kendra (2011–2015), organizing youth leadership, personality, and civic initiatives.',
      tag: 'Youth Empowerment',
    },
    {
      id: '03',
      title: 'Structured Self-Paced & Guided Modules',
      desc: 'Clear, progressive modules with reflection exercises, practical assignments, and progress tracking inside the student LMS.',
      tag: 'LMS Experience',
    },
    {
      id: '04',
      title: 'Communication & Public Speaking Focus',
      desc: 'Dedicated training on verbal clarity, stage confidence, structured presentations, and persuasive audience engagement.',
      tag: 'Skill Building',
    },
    {
      id: '05',
      title: 'Civic Responsibility & Critical Thinking',
      desc: 'Grounded in Political Science scholarship—helping learners think critically about democracy, governance, and social participation.',
      tag: 'Civic Awareness',
    },
    {
      id: '06',
      title: 'One-on-One & Group Mentoring Support',
      desc: 'Direct pathways to book mentoring sessions for life coaching, student counselling, career guidance, and leadership development.',
      tag: 'Personal Guidance',
    }
  ]

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-[#F3F6FB] relative overflow-hidden border-t border-[#0B315B]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#0B315B]/15 text-[#0B315B] text-[11px] font-bold uppercase tracking-widest shadow-2xs">
            <JPALogo size="w-4 h-4" rounded="rounded-xs" />
            <span>Leadership &amp; Youth Development</span>
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-[#0B315B] tracking-tight leading-tight">
            What Sets This Learning Platform Apart
          </h2>

          <p className="font-inter text-xs sm:text-sm md:text-base text-[#344054] leading-relaxed font-normal">
            Combining academic depth, grassroots youth leadership, and a modern learning management system built for measurable student progress.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {features.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#0B315B]/10 hover:border-[#D6A63D] rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-[#0B315B] text-[#D6A63D]">
                    {item.id}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#14559A]">
                    {item.tag}
                  </span>
                </div>
                <h3 className="font-inter text-base sm:text-lg font-bold text-[#0B315B] group-hover:text-[#14559A] transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="font-inter text-xs sm:text-sm text-[#344054] leading-relaxed">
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

export default DistinguishingFeaturesSection
