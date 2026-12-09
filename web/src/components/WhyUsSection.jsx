import React from 'react'
import { Link } from 'react-router-dom'

const PILLARS = [
  {
    num: '01',
    title: '25+ Years of Real-World Guidance',
    desc: 'Rooted in decades of higher education teaching, institutional leadership as Officiating Principal, and NYKS youth coordination.'
  },
  {
    num: '02',
    title: 'Practical, Action-First Curriculum',
    desc: 'Every module pairs clear concepts with reflection exercises, study discipline, and measurable personal action plans.'
  },
  {
    num: '03',
    title: 'Confidence, Communication & Civic Clarity',
    desc: 'Develop public speaking poise, interview readiness, and constitutional awareness guided by a PhD in Political Science.'
  }
]

const AUDIENCE = [
  'College & University Students',
  'Youth & Emerging Leaders',
  'Job Seekers & Interviewees',
  'Aspiring Public Speakers',
  'Civic-Minded Citizens',
  'Working Professionals'
]

const WhyUsSection = () => {
  return (
    <section className="py-16 sm:py-20 md:py-24 bg-white relative overflow-hidden border-t border-[#0B315B]/10 font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Content: Pillars + Audience */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-[#F3F6FB] text-[#0B315B] border border-[#0B315B]/15">
                <span className="w-2 h-2 rounded-full bg-[#D6A63D]" />
                Why Learn With Dr. Arya?
              </span>

              <h2 className="text-3xl sm:text-4xl font-black text-[#0B315B] tracking-tight leading-tight">
                Practical Mentoring Built for{' '}
                <span className="text-[#14559A]">Lasting Transformation</span>
              </h2>

              <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
                True education builds character, clarity of purpose, disciplined habits, and the confidence to lead in academics, career, and community life.
              </p>
            </div>

            <div className="space-y-4">
              {PILLARS.map((item) => (
                <div
                  key={item.num}
                  className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-5 flex items-start gap-4 hover:border-[#D6A63D] transition-colors"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#0B315B] text-[#D6A63D] flex items-center justify-center font-black text-xs shrink-0">
                    {item.num}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#0B315B]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Who Should Join Pills */}
            <div className="space-y-3 pt-1">
              <p className="text-xs font-bold uppercase tracking-widest text-[#14559A]">
                Who Should Join?
              </p>
              <div className="flex flex-wrap gap-2.5">
                {AUDIENCE.map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F3F6FB] border border-[#0B315B]/12 text-xs font-semibold text-[#0B315B]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D6A63D]" />
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Visual Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-[#F3F6FB] aspect-[4/4.3] relative">
              <img
                src="/images/programs-workshop.jpg"
                alt="Youth leadership and public speaking workshop"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B315B]/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D6A63D]">
                  Youth &amp; Leadership Workshops
                </span>
                <p className="text-base sm:text-lg font-bold leading-snug">
                  From classroom clarity to confident public leadership.
                </p>
              </div>
            </div>

            <div className="bg-[#0B315B] text-white rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#D6A63D] uppercase tracking-wider">Ready to Start?</p>
                <p className="text-sm font-semibold text-white">Explore all 7 learning programs</p>
              </div>
              <Link
                to="/courses"
                className="px-4 py-2 rounded-full bg-[#D6A63D] hover:bg-[#c5962e] text-[#0B315B] font-bold text-xs uppercase tracking-wider shrink-0 transition-colors"
              >
                Explore →
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default WhyUsSection
