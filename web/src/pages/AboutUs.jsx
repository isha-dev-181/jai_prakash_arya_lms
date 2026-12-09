import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import JPALogo from '../components/JPALogo'

const AboutUs = () => {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const experience = [
    {
      period: 'January 2025 – Present',
      role: 'Assistant Professor in Political Science',
      detail: 'Teaching, academic mentorship, civic education, and student guidance in higher education.'
    },
    {
      period: 'November 2015 – December 2024',
      role: 'Lecturer in Political Science & Officiating Principal',
      detail: 'Combined classroom instruction with institutional leadership, academic administration, and student development.'
    },
    {
      period: 'August 2011 – October 2015',
      role: 'District Youth Coordinator, Nehru Yuva Kendra',
      detail: 'Led district-wide youth empowerment, personality development, community leadership, and civic participation programmes.'
    },
    {
      period: 'August 2006 – July 2011',
      role: 'Lecturer in Political Science',
      detail: 'Taught Political Science and mentored students in academic discipline, critical thinking, and career planning.'
    },
    {
      period: '1993 – 2004',
      role: 'Community & Youth Development Roles',
      detail: 'Grassroots youth engagement, community coordination, and social development initiatives.'
    }
  ]

  const education = [
    { year: '2020', degree: 'PhD in Political Science' },
    { year: '2012', degree: 'Uttarakhand State Eligibility Test (U-SET)' },
    { year: '2001', degree: 'PG Diploma in Computer Application (PGDCA)' },
    { year: '2000', degree: 'PG Diploma in Tourism' },
    { year: '1999', degree: 'MA in Political Science' }
  ]

  const coachingFocus = [
    'Life Coaching & Personal Growth',
    'Student Counselling & Academic Planning',
    'Career Development & Interview Readiness',
    'Leadership & Confidence Building',
    'Youth Motivation & Personality Development',
    'Communication & Public Speaking',
    'Political Science & Civic Awareness',
    'Community Leadership & Educational Consulting'
  ]

  const mentoringMethodology = [
    {
      num: '01',
      title: 'Self-Awareness First',
      desc: 'Helping learners identify their strengths, values, and aspirations with clarity.'
    },
    {
      num: '02',
      title: 'Structured Goal Direction',
      desc: 'Turning broad ambitions into realistic, measurable short-term and long-term steps.'
    },
    {
      num: '03',
      title: 'Discipline & Resilience',
      desc: 'Building daily habits, time management, and practical decision-making under pressure.'
    },
    {
      num: '04',
      title: 'Purposeful Leadership',
      desc: 'Developing communication, teamwork, and civic responsibility for lasting impact.'
    }
  ]

  return (
    <div className="w-full bg-[#F3F6FB] min-h-screen text-[#344054] pt-32 sm:pt-36 pb-24 font-inter selection:bg-[#0B315B] selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-12 sm:space-y-16">
        
        {/* 1. PROFESSIONAL INTRODUCTION */}
        <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 md:p-14 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F3F6FB] border border-[#0B315B]/15 shadow-2xs">
            <JPALogo size="w-4 h-4" rounded="rounded-xs" />
            <span className="text-xs font-bold text-[#0B315B] tracking-wider uppercase">
              Learn. Grow. Lead.
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0B315B] tracking-tight leading-tight">
            Dr. Jai Prakash Arya
          </h1>
          <p className="text-base sm:text-lg font-bold text-[#14559A]">
            Life Coach &amp; Leadership Mentor | Assistant Professor of Political Science | Youth Development &amp; Socio-Political Expert
          </p>

          <p className="text-base sm:text-lg text-[#344054] leading-relaxed font-normal">
            With over 25 years of experience spanning higher education, institutional leadership, and national youth development, Dr. Jai Prakash Arya empowers students, youth, and professionals to build confidence, achieve meaningful goals, and lead purposeful lives.
          </p>

          <div className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-5 sm:p-6">
            <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
              <strong className="text-[#0B315B]">Career Value Proposition:</strong> Combining a PhD in Political Science, administrative leadership as Officiating Principal, and grassroots coordination with Nehru Yuva Kendra, Dr. Arya bridges academic depth with practical life coaching and leadership mentoring.
            </p>
          </div>
        </section>

        {/* 2. VERIFIED PROFESSIONAL EXPERIENCE */}
        <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Verified Timeline</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B] tracking-tight">
              Professional Experience (25+ Years)
            </h2>
          </div>

          <div className="space-y-4">
            {experience.map((item, idx) => (
              <div
                key={idx}
                className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#14559A]">
                    {item.period}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-[#0B315B]">{item.role}</h3>
                  <p className="text-sm text-[#344054]">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. ACADEMIC BACKGROUND & CORE FOCUS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Qualifications</span>
              <h2 className="text-2xl font-black text-[#0B315B]">Academic Background</h2>
            </div>
            <div className="space-y-3">
              {education.map((edu, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-[#F3F6FB] border border-[#0B315B]/10">
                  <span className="text-sm font-bold text-[#0B315B]">{edu.degree}</span>
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-[#0B315B] text-[#D6A63D] shrink-0 ml-3">
                    {edu.year}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Specializations</span>
              <h2 className="text-2xl font-black text-[#0B315B]">Core Coaching &amp; Leadership Focus</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {coachingFocus.map((focus, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#F3F6FB] border border-[#0B315B]/10">
                  <span className="w-2 h-2 rounded-full bg-[#D6A63D] mt-1.5 shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[#0B315B]">{focus}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* 4. MENTORING METHODOLOGY */}
        <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Approach</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">Mentoring Methodology</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {mentoringMethodology.map((step) => (
              <div key={step.num} className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-5 space-y-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0B315B] text-[#D6A63D] text-xs font-black">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-[#0B315B]">{step.title}</h3>
                <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. CTA */}
        <section className="bg-gradient-to-br from-[#0B315B] to-[#14559A] rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black">Connect with Dr. Jai Prakash Arya</h2>
            <p className="text-sm sm:text-base text-slate-200">
              Almora, Uttarakhand, India • Explore structured learning programs or request a mentoring session.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/courses"
              className="px-7 py-3.5 rounded-full bg-[#D6A63D] text-[#0B315B] font-bold text-xs sm:text-sm tracking-wide hover:bg-[#c5962e] transition-colors"
            >
              Explore Programs
            </Link>
            <Link
              to="/contact"
              className="px-7 py-3.5 rounded-full bg-white/15 border border-white/25 text-white font-bold text-xs sm:text-sm tracking-wide hover:bg-white/25 transition-colors"
            >
              Contact &amp; Enquiry
            </Link>
          </div>
        </section>

      </div>
    </div>
  )
}

export default AboutUs
