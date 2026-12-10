import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'

const Services = () => {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const mentoringServices = [
    {
      num: '01',
      title: 'Life Coaching',
      desc: 'Personal clarity, confidence building, positive habit formation, resilience, and purposeful life direction.'
    },
    {
      num: '02',
      title: 'Student Counselling',
      desc: 'Academic focus, study planning, exam stress management, and overcoming hesitation in college and school.'
    },
    {
      num: '03',
      title: 'Career Guidance',
      desc: 'Identifying strengths and interests, career research, academic roadmaps, and interview preparation.'
    },
    {
      num: '04',
      title: 'Leadership Mentoring',
      desc: 'Decision-making, team collaboration, conflict resolution, and building an authentic personal leadership style.'
    },
    {
      num: '05',
      title: 'Youth Motivation',
      desc: 'Purpose-driven workshops and mentoring rooted in years of Nehru Yuva Kendra youth coordination.'
    },
    {
      num: '06',
      title: 'Personality Development',
      desc: 'Self-discipline, positive mindset, emotional balance, and confident interpersonal presence.'
    },
    {
      num: '07',
      title: 'Public Speaking',
      desc: 'Overcoming stage fear, structuring impactful speeches, verbal/non-verbal delivery, and audience engagement.'
    },
    {
      num: '08',
      title: 'Community Leadership',
      desc: 'Civic responsibility, social participation, and collaborative initiatives for positive community impact.'
    }
  ]

  return (
    <div className="w-full bg-[#F3F6FB] min-h-screen text-[#344054] pb-24 font-inter selection:bg-[#0B315B] selection:text-white">
      {/* Hero */}
      <section className="bg-[#0B315B] text-white border-b border-[#0B315B]/20 pt-36 sm:pt-40 pb-10 sm:pb-12 mb-10 sm:mb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Mentoring Services by Dr. Jai Prakash Arya
          </h1>

          <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-3xl">
            Personalized guidance and structured mentoring for students, youth, and professionals—combining 25+ years of academic, administrative, and youth development experience.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
              className="px-7 py-3.5 rounded-full bg-[#D6A63D] hover:bg-[#e4b64f] text-[#0B315B] font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
            >
              Book a Mentoring Session
            </button>
            <Link
              to="/courses"
              className="px-7 py-3.5 rounded-full bg-white/10 border border-white/25 text-white hover:bg-white/20 font-bold text-xs sm:text-sm tracking-wide transition-colors"
            >
              Explore Learning Programs
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-12 sm:space-y-16">

        {/* 8 Mentoring Services Grid */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Core Areas</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">
              Dedicated Mentoring Tracks
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {mentoringServices.map((service) => (
              <div
                key={service.num}
                className="bg-white border border-[#0B315B]/10 hover:border-[#D6A63D] rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0B315B] text-[#D6A63D] text-xs font-black">
                    {service.num}
                  </span>
                  <h3 className="text-lg font-bold text-[#0B315B]">{service.title}</h3>
                  <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">{service.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent('open-book-consultation', { detail: { service: service.title } })
                    )
                  }
                  className="text-left text-xs font-bold text-[#14559A] hover:text-[#0B315B] uppercase tracking-wider cursor-pointer"
                >
                  Request Session →
                </button>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  )
}

export default Services
