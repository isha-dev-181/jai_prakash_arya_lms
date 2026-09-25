import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useLanguage } from '../context/LanguageContext'

const Hero = ({ isLoaded }) => {
  const containerRef = useRef(null)
  const contentRef = useRef(null)
  const imageRef = useRef(null)
  const featureStripRef = useRef(null)
  const navigate = useNavigate()
  const { t } = useLanguage()

  useEffect(() => {
    if (!isLoaded) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ 
        defaults: { ease: 'expo.out', duration: 1.4 }
      })

      gsap.to(containerRef.current, { opacity: 1, pointerEvents: 'auto', duration: 0.1 })
      gsap.set('.hero-reveal-up', { y: 30, opacity: 0 })
      gsap.set(imageRef.current, { scale: 1.05, opacity: 0 })
      gsap.set('.hero-feature-card', { y: 25, opacity: 0 })

      tl.to(imageRef.current, { scale: 1, opacity: 1, duration: 2.0 })
        .to('.hero-reveal-up', { y: 0, opacity: 1, stagger: 0.08 }, '-=1.6')
        .to('.hero-feature-card', { y: 0, opacity: 1, stagger: 0.06, duration: 0.8 }, '-=0.7')
    }, containerRef)

    return () => ctx.revert()
  }, [isLoaded])

  const featureItems = [
    {
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      ),
      title: t('expertInstructors'),
      desc: t('expertInstructorsDesc')
    },
    {
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      ),
      title: t('handsOnProjects'),
      desc: t('handsOnProjectsDesc')
    },
    {
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
      title: t('recognizedCert'),
      desc: t('recognizedCertDesc')
    },
    {
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          <path d="M12 7v4" />
          <path d="M12 15h.01" />
        </svg>
      ),
      title: t('mentorSupport'),
      desc: t('mentorSupportDesc')
    }
  ]

  return (
    <section 
      ref={containerRef} 
      className="relative min-h-[90vh] bg-gradient-to-b from-slate-50 via-white to-slate-50 flex flex-col items-center justify-center overflow-hidden opacity-0 pointer-events-none transition-opacity duration-300 pt-24 sm:pt-28 md:pt-36 lg:pt-40 pb-12 sm:pb-16"
    >
      {/* Dynamic Animated Ambient Background Glow */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Soft Blue Radial Ambient Orbs */}
        <div className="absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] bg-accent/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-[25%] -right-[10%] w-[50vw] h-[50vw] bg-sky-500/10 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-[5%] left-[20%] w-[35vw] h-[35vw] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        
        {/* Subtle Precision Grid Backdrop */}
        <div 
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #0F172A 1px, transparent 0)`,
            backgroundSize: '36px 36px'
          }}
        />
      </div>

      {/* Main Hero Grid Content */}
      <div className="relative z-10 w-full max-w-7xl px-4 sm:px-6 md:px-12 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 items-center">
        
        {/* Left Column: Authoritative Clean Typography & CTAs (7 cols on lg) */}
        <div ref={contentRef} className="lg:col-span-7 flex flex-col items-start space-y-5 sm:space-y-6 pt-2 lg:pt-0">
          
          {/* Status Badge */}
          <div className="hero-reveal-up inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/80 shadow-2xs backdrop-blur-sm">
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse shadow-sm" />
            <span className="font-inter text-[10px] sm:text-[11px] md:text-xs text-accent uppercase tracking-wider font-bold">
              {t('heroBadge')}
            </span>
          </div>

          {/* Master Headline - Compact, High-Precision Financial Advisory Typography */}
          <div className="flex flex-col w-full space-y-0.5 sm:space-y-1">
            <h1 className="hero-reveal-up font-inter text-2xl sm:text-3xl md:text-4xl lg:text-[2.6rem] xl:text-[2.85rem] text-slate-900 font-black leading-[1.18] tracking-tight">
              {t('heroTitleLine1')}
            </h1>
            <h1 className="hero-reveal-up font-inter text-2xl sm:text-3xl md:text-4xl lg:text-[2.6rem] xl:text-[2.85rem] text-accent font-black leading-[1.18] tracking-tight">
              {t('heroTitleLine2')}
            </h1>
          </div>
          
          {/* Subtitle / Description */}
          <p className="hero-reveal-up font-inter text-xs sm:text-sm md:text-base text-slate-600 max-w-xl leading-relaxed font-normal">
            {t('heroDesc')}
          </p>

          {/* Primary Action Buttons */}
          <div className="hero-reveal-up pt-2 flex gap-3 sm:gap-4 w-full flex-col sm:flex-row">
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
              className="bg-accent text-white font-bold px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-inter text-xs uppercase tracking-wider hover:bg-[#00285c] hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2.5 group shadow-accent-soft cursor-pointer w-full sm:w-auto"
            >
              <span>Book Consultation</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="stroke-white group-hover:translate-x-1 transition-transform">
                <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button 
              onClick={() => navigate('/about')}
              className="px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-inter text-xs font-bold uppercase tracking-wider border border-slate-300 text-slate-800 bg-white hover:bg-slate-50 hover:border-slate-400 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer w-full sm:w-auto"
            >
              <span>About Advisory</span>
            </button>
          </div>

          {/* Social Proof & Rating Strip */}
          <div className="hero-reveal-up pt-4 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 border-t border-slate-200/80 w-full max-w-xl">
            {/* Student Avatar Cluster */}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">SK</div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">AR</div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">PS</div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-accent text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white">DV</div>
              </div>
              <div className="flex flex-col">
                <span className="font-inter text-xs font-bold text-slate-900">{t('joinStudents')}</span>
                <span className="font-inter text-[11px] text-slate-500 font-medium">98.4% Course Satisfaction</span>
              </div>
            </div>

            {/* Star Rating Badge */}
            <div className="flex items-center gap-2 sm:border-l sm:border-slate-200/80 sm:pl-6">
              <div className="flex text-amber-500 text-xs sm:text-sm">
                {'★'.repeat(5)}
              </div>
              <div className="flex flex-col">
                <span className="font-inter text-xs font-bold text-slate-900">4.9 / 5.0</span>
                <span className="font-inter text-[11px] text-slate-500 font-medium">{t('verifiedReviews')}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Founder Executive Card (5 cols on lg) */}
        <div className="lg:col-span-5 relative w-full flex items-center justify-center mt-4 sm:mt-6 lg:mt-0">
          
          {/* Ambient Glowing Backdrop Ring */}
          <div className="absolute w-[260px] sm:w-[340px] md:w-[420px] h-[260px] sm:h-[340px] md:h-[420px] rounded-full bg-gradient-to-tr from-blue-100/60 to-sky-50/40 border border-blue-200/50 -z-10 blur-xl" />
          
          {/* Executive Portrait Card */}
          <div 
            ref={imageRef}
            className="w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[390px] aspect-[4/5] rounded-3xl overflow-hidden bg-slate-900 border-2 border-white shadow-2xl relative group"
          >
            <img 
              src="/Arpit.png" 
              alt="CA Arpit S. Kabra - Founder" 
              className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
            />
            {/* Glass Overlay Tag */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent p-4 sm:p-5 text-white">
              <span className="font-inter text-[9px] sm:text-[10px] font-bold text-amber-300 uppercase tracking-widest block mb-0.5">
                Chartered Accountant & Founder
              </span>
              <h3 className="font-inter text-base sm:text-lg font-bold text-white leading-tight">CA Arpit S. Kabra</h3>
              <p className="font-inter text-[11px] sm:text-xs text-blue-200 mt-0.5">Ex-IDBI Capital • Edelweiss • ICICI • EPL</p>
            </div>
          </div>

        </div>

      </div>

      {/* Extra Design: Modern 4-Pillar Feature Strip at Base of Hero */}
      <div ref={featureStripRef} className="relative z-10 w-full max-w-7xl px-4 sm:px-6 md:px-12 lg:px-16 mt-12 sm:mt-16 md:mt-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-6">
          {featureItems.map((item, index) => (
            <div 
              key={index} 
              className="hero-feature-card group bg-white border border-slate-200/90 p-4 sm:p-5 md:p-6 rounded-2xl shadow-2xs hover:shadow-md hover:border-blue-300 transition-all duration-300 flex items-start gap-3.5 sm:gap-4"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-blue-50/80 border border-blue-100 flex-shrink-0 flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-colors duration-300">
                <div className="group-hover:text-white transition-colors">
                  {React.cloneElement(item.icon, {
                    className: "group-hover:text-white transition-colors text-accent stroke-current"
                  })}
                </div>
              </div>
              <div className="flex flex-col space-y-0.5 sm:space-y-1">
                <h3 className="font-inter text-xs sm:text-sm font-bold text-slate-900 group-hover:text-accent transition-colors">
                  {item.title}
                </h3>
                <p className="font-inter text-[11px] sm:text-xs text-slate-500 leading-relaxed">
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

export default Hero
