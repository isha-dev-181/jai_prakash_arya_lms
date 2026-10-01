import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import DivyamLogo from '../components/DivyamLogo'

const AboutUs = () => {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const operatingPrinciples = [
    {
      num: '01',
      title: 'Practical relevance',
      desc: 'Every topic is presented as it is applied within an institutional credit function.'
    },
    {
      num: '02',
      title: 'Transparency and accountability',
      desc: 'Reflected in how we communicate with prospective and enrolled participants at every stage.'
    },
    {
      num: '03',
      title: 'Direct mentorship',
      desc: 'Participants engage directly with the trainer, rather than through pre-recorded material alone.'
    },
    {
      num: '04',
      title: 'Continuity of support',
      desc: 'Through recordings, Q&A sessions and an ongoing professional community following course completion.'
    }
  ]

  const institutions = [
    'IDBI Capital',
    'Edelweiss',
    'ICICI Bank',
    'EPL Ltd'
  ]

  const professionalRecords = [
    'Executed loan transactions exceeding Rs. 15,000 crore, involving direct exposure to the structuring, negotiation and sanction of corporate credit proposals',
    'Oversaw CFO functions for organisations with aggregate revenue exceeding Rs. 3,000 crore, providing corresponding experience of loan requirements from the borrower\'s perspective',
    'Managed investments exceeding Rs. 300 crore',
    'Executed loan transactions across PSU banks, private banks, foreign banks and NBFCs, providing insight into variations in credit assessment practice across institution types'
  ]

  const whyChooseUs = [
    'A curriculum developed from documented transaction experience rather than general theory',
    'Assessment templates, a ratio calculator, and interview and client-discussion toolkits, suitable for direct professional use',
    'Continued access to support following course completion, through recordings, monthly Q&A sessions and a professional community',
    'A trainer with direct experience on all sides of the credit relationship — as a Relationship Manager or Credit Analyst of bank / NBFC, as an loan advisor or working in the treasury / fund raising team of the borrowing company'
  ]

  const whoWeServe = [
    'Retail loan banking professionals and advisors',
    'Banking professionals in back-office or operations functions',
    'Fresher MBAs, Chartered Accountants and other graduates entering the finance sector',
    'Treasury professionals responsible for corporate borrowing relationships',
    'Independent finance advisors developing a Corporate Loan advisory practice',
    'Any other person with interest in Corporate Loan and Credit Analysis Profile'
  ]

  return (
    <div className="w-full bg-slate-50 min-h-screen text-slate-900 pt-28 pb-24 font-inter selection:bg-accent selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-12 sm:space-y-16">
        
        {/* 1. HERO: ABOUT DIVYAM FINCAP SERVICES */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-14 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs">
            <DivyamLogo size="w-4 h-4" rounded="rounded-xs" />
            <span className="text-xs font-bold text-accent tracking-wider uppercase">
              Your Trust Is Our Treasure
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            About Divyam Fincap Services
          </h1>

          <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal">
            Divyam Fincap Services provides professional training in Corporate Loan structuring and Credit Analysis for banking, finance and credit professionals. Our name reflects our operating principle — “Your Trust Is Our Treasure” — and governs how we design our programmes, communicate with participants, and support learners beyond the classroom.
          </p>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal bg-slate-50 border border-slate-200/80 rounded-2xl p-5 sm:p-6">
            Our curriculum is developed from documented professional experience rather than general course material: it draws on real, worked case studies, both approved and declined / rejected loan proposal, along with assessment templates and interview scenarios drawn from institutional practice. Our objective is that every participant completes the programme not only informed, but able to apply that knowledge in a professional setting with confidence.
          </p>
        </section>

        {/* 2 & 3. OUR BACKGROUND & PURPOSE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          
          {/* Background */}
          <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Context</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Our Background
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Divyam Fincap Services was established to address a specific and recurring observation within the banking sector: a large number of capable professionals seek to move into Corporate Loan and Credit Analysis roles, yet have limited access to structured, practically oriented training. Conventional courses typically address definitions and theory, whereas advancement within banks depends substantially on sound judgement, the ability to withstand interview scrutiny, and the capacity to conduct a professional conversation with a client or senior official.
              </p>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 pt-2 border-t border-slate-100">
              Designed to bridge the gap combining documented experience with live training.
            </p>
          </section>

          {/* Purpose */}
          <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold text-accent uppercase tracking-wider block">Mission</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Our Purpose
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                To provide practitioner-led training that connects theoretical finance knowledge with the practical demands of Corporate Loan and Credit Analysis work, enabling professionals from varied backgrounds to progress confidently into corporate loan and credit analysis roles.
              </p>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 pt-2 border-t border-slate-100">
              Enabling banking & credit professionals to transition into institutional lending roles.
            </p>
          </section>

        </div>

        {/* 4. OUR OPERATING PRINCIPLES */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Our Operating Principles
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Four fundamental guidelines that govern our training programmes and student support:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {operatingPrinciples.map((item, index) => (
              <div 
                key={index}
                className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-3 shadow-xs hover:border-accent/40 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 text-accent font-black text-xs flex items-center justify-center">
                  {item.num}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. FOUNDER AND LEAD TRAINER — CA ARPIT SURESH KABRA */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 flex justify-center">
              <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-900">
                <img 
                  src="/Arpit.png" 
                  alt="CA Arpit Suresh Kabra" 
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-8 space-y-3">
              <span className="text-xs font-bold text-accent uppercase tracking-wider block">
                Lead Trainer Profile
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                CA Arpit Suresh Kabra
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                CA Arpit Suresh Kabra is a Qualified Chartered Accountant and former banking professional with direct experience of more than 15 years across corporate lending, credit analysis and corporate finance.
              </p>
            </div>
          </div>

          {/* Prior Institutional Experience */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Prior Institutional Engagements:
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {institutions.map((inst, idx) => (
                <div 
                  key={idx}
                  className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-center text-sm font-bold text-slate-800"
                >
                  {inst}
                </div>
              ))}
            </div>
          </div>

          {/* Professional Record */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Documented Professional Record:
            </h3>
            <div className="grid grid-cols-1 gap-2.5">
              {professionalRecords.map((record, idx) => (
                <div 
                  key={idx}
                  className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5"
                >
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 shrink-0" />
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-normal">
                    {record}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80">
            <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
              This combined experience — as banker, CFO function and treasury manager — underpins the practical orientation of the course. Each framework presented has been applied by CA Arpit Suresh Kabra in an actual transaction, rather than derived solely from published material.
            </p>
          </div>
        </section>

        {/* 6. WHY PROFESSIONALS CHOOSE TO TRAIN WITH US */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Why Professionals Choose to Train With Us
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Four key factors that distinguish our methodology from conventional coursework:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {whyChooseUs.map((item, idx) => (
              <div 
                key={idx}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex items-start gap-3.5 shadow-xs"
              >
                <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-accent font-black text-xs shrink-0 mt-0.5">
                  ✓
                </div>
                <p className="text-sm text-slate-800 leading-relaxed font-normal">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 7. WHO WE SERVE */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Who We Serve
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Participants in our programmes typically come from the following professional backgrounds:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {whoWeServe.map((item, idx) => (
              <div 
                key={idx}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex items-start gap-3 shadow-xs"
              >
                <div className="w-2 h-2 rounded-full bg-accent mt-2 shrink-0" />
                <p className="text-sm font-semibold text-slate-800 leading-snug">
                  {item}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 text-sm font-bold text-accent hover:text-blue-800 hover:underline transition-all"
            >
              <span>Explore our Mastery Courses</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </section>

      </div>
    </div>
  )
}

export default AboutUs
