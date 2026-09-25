import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import DivyamLogo from '../components/DivyamLogo'

gsap.registerPlugin(ScrollTrigger)

const AboutUs = () => {
  const heroRef = useRef(null)
  const statsRef = useRef(null)
  const pillarsRef = useRef(null)
  const founderRef = useRef(null)
  const processRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)

    const ctx = gsap.context(() => {
      // Hero Entrance
      gsap.fromTo('.about-hero-reveal',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'all'
        }
      )

      // Stats Reveal
      if (statsRef.current) {
        gsap.fromTo('.about-stat-card',
          { y: 20, opacity: 0 },
          {
            scrollTrigger: {
              trigger: statsRef.current,
              start: 'top 90%',
              toggleActions: 'play none none none'
            },
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        )
      }

      // Pillars Reveal (Integrated Solutions Across the Financial Spectrum)
      if (pillarsRef.current) {
        gsap.fromTo('.about-pillar-card',
          { y: 25, opacity: 0 },
          {
            scrollTrigger: {
              trigger: pillarsRef.current,
              start: 'top 90%',
              toggleActions: 'play none none none'
            },
            y: 0,
            opacity: 1,
            stagger: 0.1,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        )
      }

      // Founder Spotlight Reveal
      if (founderRef.current) {
        gsap.fromTo('.founder-reveal',
          { y: 30, opacity: 0 },
          {
            scrollTrigger: {
              trigger: founderRef.current,
              start: 'top 90%',
              toggleActions: 'play none none none'
            },
            y: 0,
            opacity: 1,
            stagger: 0.1,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        )
      }
    })

    const timer = setTimeout(() => {
      try {
        ScrollTrigger.refresh()
      } catch (e) {}
    }, 150)

    return () => {
      clearTimeout(timer)
      ctx.revert()
    }
  }, [])

  const pastInstitutions = [
    {
      name: 'IDBI Capital Market Services Ltd',
      role: 'Investment Banking & Capital Markets',
      tag: 'Capital Markets'
    },
    {
      name: 'Edelweiss Financial Services Ltd',
      role: 'Structured Finance & Treasury',
      tag: 'Wealth & Asset Mgmt'
    },
    {
      name: 'ICICI Bank Limited',
      role: 'Corporate Banking & Treasury Solutions',
      tag: 'Commercial Banking'
    },
    {
      name: 'EPL Ltd',
      role: 'Global Treasury & Corporate Finance',
      tag: 'Global Conglomerate'
    }
  ]

  const pillars = [
    {
      number: '01',
      title: 'End-to-End Capital Solutions',
      desc: 'Structured debt syndication, working capital optimization, and bespoke loan products tailored to fuel sustainable corporate growth and enterprise expansion.',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      )
    },
    {
      number: '02',
      title: 'Strategic Wealth Management',
      desc: 'Holistic wealth planning, multi-asset allocation, and high-precision investment governance to preserve, protect, and amplify generational wealth.',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
          <path d="M22 12A10 10 0 0 0 12 2v10z" />
        </svg>
      )
    },
    {
      number: '03',
      title: 'Virtual CFO Advisory',
      desc: 'Executive-level financial guidance, cash-flow modeling, tax structuring, and compliance oversight to empower high-growth startups and established businesses.',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      )
    },
    {
      number: '04',
      title: 'Relationship-Driven Outcomes',
      desc: 'Our long-term advisory model combines institutional rigor with a boutique level of dedicated personal care, ensuring strategic alignment at every milestone.',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      )
    }
  ]

  const advisorySteps = [
    {
      step: '01',
      title: 'Strategic Diagnostic',
      desc: 'In-depth assessment of your financial health, capital requirements, and growth benchmarks.'
    },
    {
      step: '02',
      title: 'Bespoke Structuring',
      desc: 'Architecting custom financial frameworks tailored to market realities and compliance norms.'
    },
    {
      step: '03',
      title: 'Precision Execution',
      desc: 'Seamless implementation with financial institutions, treasury counterparties, and regulatory bodies.'
    },
    {
      step: '04',
      title: 'Continuous Stewardship',
      desc: 'Ongoing portfolio monitoring, risk calibration, and wealth optimization as your enterprise scales.'
    }
  ]

  return (
    <div className="w-full bg-slate-50 min-h-screen text-slate-900 pt-24 sm:pt-28 md:pt-36 pb-16 sm:pb-20">
      
      {/* 1. HERO SECTION */}
      <section ref={heroRef} className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 mb-14 sm:mb-20">
        <div className="flex flex-col items-center text-center space-y-4 sm:space-y-6 max-w-4xl mx-auto">
          
          {/* Eyebrow Pill */}
          <div className="about-hero-reveal inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs">
            <DivyamLogo size="w-3.5 h-3.5 sm:w-4 sm:h-4" rounded="rounded-xs" />
            <span className="font-inter text-[10px] sm:text-xs font-bold text-accent tracking-wider uppercase">
              Chartered Accountant-Led Financial Advisory
            </span>
          </div>

          {/* Headline */}
          <h1 className="about-hero-reveal font-inter text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.14]">
            Integrated Financial Advisory for <span className="text-accent">Growth, Capital & Wealth</span>
          </h1>

          {/* Core Mission Subtitle */}
          <p className="about-hero-reveal font-inter text-xs sm:text-sm md:text-base lg:text-lg text-slate-600 leading-relaxed max-w-3xl font-normal">
            Divyam Fincap Services is a premier financial advisory firm specializing in end-to-end capital solutions and wealth management. We partner with visionary businesses and discerning individuals to deliver structured, scalable, and result-oriented outcomes across every stage of the financial lifecycle.
          </p>

          {/* CTA Buttons */}
          <div className="about-hero-reveal pt-2 sm:pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
              className="bg-accent text-white font-bold px-7 sm:px-8 py-3 sm:py-3.5 rounded-full font-inter text-xs uppercase tracking-wider hover:bg-[#002657] hover:shadow-lg active:scale-95 transition-all shadow-accent-soft flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <span>Book Strategic Consultation</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
            <Link
              to="/courses"
              className="border border-slate-300 bg-white text-slate-800 font-bold px-7 sm:px-8 py-3 sm:py-3.5 rounded-full font-inter text-xs uppercase tracking-wider hover:bg-slate-50 hover:border-slate-400 active:scale-95 transition-all shadow-2xs text-center"
            >
              Explore Programs & Services
            </Link>
          </div>
        </div>

        {/* STATS STRIP */}
        <div ref={statsRef} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-6 mt-12 sm:mt-16 max-w-5xl mx-auto">
          {[
            { metric: '15+ Years', label: 'Domain & Treasury Pedigree', sub: 'Institutional-grade advisory experience' },
            { metric: '100%', label: 'Bespoke Tailored Solutions', sub: 'Customized to your specific market realities' },
            { metric: 'Dual Standard', label: 'Institutional Precision', sub: 'Blended with boutique personal care' }
          ].map((stat, i) => (
            <div key={i} className="about-stat-card bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs text-center space-y-1.5 sm:space-y-2 hover:border-accent/40 transition-colors">
              <span className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-accent tracking-tight">{stat.metric}</span>
              <h4 className="font-inter text-xs sm:text-sm font-bold text-slate-900">{stat.label}</h4>
              <p className="font-inter text-[11px] sm:text-xs text-slate-500 leading-normal">{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CAPABILITIES / 4 PILLARS */}
      <section ref={pillarsRef} className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 mb-16 sm:mb-24">
        <div className="text-center space-y-2 sm:space-y-3 max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="font-inter text-[10px] sm:text-xs font-bold text-accent uppercase tracking-widest">Our Expertise</span>
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Integrated Solutions Across the Financial Spectrum
          </h2>
          <p className="font-inter text-xs sm:text-sm text-slate-600">
            Engineered to guide you seamlessly from raising capital to protecting and multiplying wealth.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {pillars.map((pillar, i) => (
            <div
              key={i}
              className="about-pillar-card group bg-white border border-slate-200/90 hover:border-accent/40 rounded-3xl p-6 sm:p-8 shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                    {pillar.icon}
                  </div>
                  <span className="font-inter text-xs sm:text-sm font-black text-slate-300 group-hover:text-accent transition-colors">
                    {pillar.number}
                  </span>
                </div>
                <h3 className="font-inter text-lg sm:text-xl font-bold text-slate-900 group-hover:text-accent transition-colors">
                  {pillar.title}
                </h3>
                <p className="font-inter text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>

              <div className="pt-4 sm:pt-6 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-accent mt-4">
                <span>Learn more in our advisory programs</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="group-hover:translate-x-1 transition-transform">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FOUNDER SPOTLIGHT SECTION */}
      <section ref={founderRef} className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 mb-16 sm:mb-24">
        <div className="bg-gradient-to-br from-[#001f47] via-[#003375] to-[#001736] text-white rounded-3xl p-6 sm:p-8 md:p-12 lg:p-16 shadow-2xl relative overflow-hidden">
          
          {/* Subtle Background Geometry */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-400/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
            
            {/* Founder Photo Column */}
            <div className="lg:col-span-5 flex flex-col items-center text-center">
              <div className="relative w-48 h-48 sm:w-64 sm:h-64 md:w-72 md:h-72 rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl bg-slate-900">
                <img
                  src="/Arpit.png"
                  alt="CA Arpit S. Kabra - Founder"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-3 sm:p-4">
                  <span className="font-inter text-[10px] sm:text-[11px] font-bold text-amber-300 tracking-wider uppercase">
                    Chartered Accountant
                  </span>
                </div>
              </div>

              <h4 className="font-inter text-lg sm:text-xl font-bold text-white mt-3 sm:mt-4">CA Arpit S. Kabra</h4>
              <p className="font-inter text-xs text-blue-200">Founder & Managing Partner</p>
            </div>

            {/* Founder Narrative Column */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <div className="founder-reveal inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
                <span>About Founder</span>
              </div>

              <h2 className="founder-reveal font-inter text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Brief Profile of Founder
              </h2>

              <p className="founder-reveal font-inter text-blue-100 text-xs sm:text-sm md:text-base leading-relaxed">
                Led by <strong className="text-white font-bold">CA Arpit S. Kabra</strong>, a qualified Chartered Accountant with over 15 years of experience in the Finance and Treasury domain, Divyam Fincap Services is built on a strong foundation of delivering structured and outcome-driven financial solutions.
              </p>

              <p className="founder-reveal font-inter text-blue-100 text-xs sm:text-sm md:text-base leading-relaxed">
                Arpit brings deep institutional expertise and tactical execution capabilities, having previously worked with esteemed market-leading organisations across capital markets, structured banking, and global treasury:
              </p>

              {/* Past Institutional Pedigree Grid */}
              <div className="founder-reveal grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                {pastInstitutions.map((inst, index) => (
                  <div key={index} className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3 sm:p-3.5 hover:bg-white/15 transition-colors">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-inter text-[9px] sm:text-[10px] font-bold text-amber-300 uppercase tracking-widest">{inst.tag}</span>
                    </div>
                    <h5 className="font-inter text-xs sm:text-sm font-bold text-white leading-snug">{inst.name}</h5>
                    <p className="font-inter text-[10px] sm:text-[11px] text-blue-200 mt-0.5">{inst.role}</p>
                  </div>
                ))}
              </div>

              {/* Quote */}
              <div className="founder-reveal pt-3 sm:pt-4 border-t border-white/15 flex items-start gap-2.5 sm:gap-3">
                <div className="text-xl sm:text-2xl text-amber-300 leading-none">“</div>
                <p className="font-inter text-xs sm:text-xs italic text-blue-100 leading-relaxed">
                  Financial success is neither accidental nor speculative. It is the natural outcome of rigorous structuring, disciplined capital allocation, and unwavering integrity.
                </p>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 5. ADVISORY PROCESS */}
      <section ref={processRef} className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 mb-16 sm:mb-24">
        <div className="text-center space-y-2 sm:space-y-3 max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="font-inter text-[10px] sm:text-xs font-bold text-accent uppercase tracking-widest">Methodology</span>
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            How We Partner With You
          </h2>
          <p className="font-inter text-xs sm:text-sm text-slate-600">
            A proven, four-step institutional workflow designed for transparency and tangible results.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {advisorySteps.map((step, idx) => (
            <div key={idx} className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-2xs relative space-y-2 sm:space-y-3 hover:border-accent/40 transition-colors">
              <span className="font-inter text-2xl sm:text-3xl font-black text-blue-100 block">{step.step}</span>
              <h4 className="font-inter text-sm sm:text-base font-bold text-slate-900">{step.title}</h4>
              <p className="font-inter text-[11px] sm:text-xs text-slate-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 md:px-12 text-center">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-14 shadow-md space-y-4 sm:space-y-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-blue-50 border border-blue-100 text-accent flex items-center justify-center mx-auto shadow-2xs">
            <DivyamLogo size="w-6 h-6 sm:w-8 sm:h-8" rounded="rounded-lg" />
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Ready to Architect Your Financial Future?
          </h2>

          <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Whether you require enterprise capital structuring or customized wealth governance, our CA-led team is ready to assist you.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
              className="bg-accent text-white font-bold px-7 sm:px-8 py-3 sm:py-3.5 rounded-full font-inter text-xs uppercase tracking-wider hover:bg-[#002657] hover:shadow-lg active:scale-95 transition-all shadow-accent-soft cursor-pointer text-center"
            >
              Get In Touch With Our Team
            </button>
            <Link
              to="/courses"
              className="border border-slate-300 text-slate-800 font-bold px-7 sm:px-8 py-3 sm:py-3.5 rounded-full font-inter text-xs uppercase tracking-wider hover:bg-slate-50 active:scale-95 transition-all text-center"
            >
              View Learning Academy
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}

export default AboutUs
>>>>>>> isha/feature-lead
