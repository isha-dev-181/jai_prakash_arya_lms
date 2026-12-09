import React from 'react'
import { Link } from 'react-router-dom'

const MILESTONES = [
  {
    period: 'Jan 2025 – Present',
    role: 'Assistant Professor in Political Science'
  },
  {
    period: 'Nov 2015 – Dec 2024',
    role: 'Lecturer in Political Science & Officiating Principal'
  },
  {
    period: 'Aug 2011 – Oct 2015',
    role: 'District Youth Coordinator, Nehru Yuva Kendra'
  },
  {
    period: 'Aug 2006 – Jul 2011',
    role: 'Lecturer in Political Science'
  }
]

const AboutTrainerSection = () => {
  return (
    <section className="py-16 sm:py-20 md:py-24 bg-white relative overflow-hidden border-t border-[#0B315B]/10 font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Visual Column */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-[#F3F6FB] aspect-[4/4.4]">
              <img
                src="/images/about-mentor.jpg"
                alt="Dr. Jai Prakash Arya mentoring students in a university seminar hall"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B315B]/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#D6A63D]">
                  Almora, Uttarakhand
                </p>
                <p className="text-lg font-black leading-tight mt-0.5">
                  Dr. Jai Prakash Arya
                </p>
                <p className="text-xs text-slate-200 mt-0.5">
                  PhD Political Science (2020) • U-SET (2012)
                </p>
              </div>
            </div>

            {/* Floating Credential Pill */}
            <div className="hidden sm:flex items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-xl border border-[#0B315B]/10 absolute -top-5 -right-4">
              <div className="w-10 h-10 rounded-xl bg-[#0B315B] text-[#D6A63D] flex items-center justify-center font-black text-sm">
                25+
              </div>
              <div className="leading-tight">
                <span className="block text-xs font-black text-[#0B315B]">Years of Service</span>
                <span className="block text-[11px] text-[#344054]">Education &amp; Youth Leadership</span>
              </div>
            </div>
          </div>

          {/* Right Editorial Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-[#F3F6FB] text-[#0B315B] border border-[#0B315B]/15">
                <span className="w-2 h-2 rounded-full bg-[#D6A63D]" />
                About Dr. Jai Prakash Arya
              </span>

              <h2 className="text-3xl sm:text-4xl font-black text-[#0B315B] tracking-tight leading-tight">
                Academic Depth Meets{' '}
                <span className="text-[#14559A]">Real-World Leadership</span>
              </h2>

              <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
                Dr. Jai Prakash Arya is a Life Coach, Leadership Mentor, Assistant Professor of Political Science, and Youth Development Expert with over 25 years of experience shaping students, institutional culture, and community leadership.
              </p>
            </div>

            {/* Verified Career Milestones */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {MILESTONES.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-4 space-y-1"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#14559A]">
                    {item.period}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-[#0B315B] leading-snug">
                    {item.role}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white text-xs sm:text-sm font-bold tracking-wide transition-all shadow-xs"
              >
                <span>Read Full Academic Profile</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#14559A] hover:text-[#0B315B] transition-colors"
              >
                <span>Explore Mentoring Services →</span>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default AboutTrainerSection
