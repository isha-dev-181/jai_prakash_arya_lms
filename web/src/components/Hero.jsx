import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import DivyamLogo from './DivyamLogo'

const Hero = ({ isLoaded }) => {
  const containerRef = useRef(null)
  const contentRef = useRef(null)
  const imageRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoaded) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ 
        defaults: { ease: 'expo.out', duration: 1.4 }
      })

      gsap.to(containerRef.current, { opacity: 1, pointerEvents: 'auto', duration: 0.1 })
      gsap.set('.hero-reveal-up', { y: 30, opacity: 0 })
      gsap.set(imageRef.current, { scale: 1.05, opacity: 0 })

      tl.to(imageRef.current, { scale: 1, opacity: 1, duration: 2.0 })
        .to('.hero-reveal-up', { y: 0, opacity: 1, stagger: 0.08 }, '-=1.6')
    }, containerRef)

    return () => ctx.revert()
  }, [isLoaded])

  return (
    <section 
      ref={containerRef} 
      className="relative min-h-[85vh] bg-gradient-to-b from-slate-50 via-white to-slate-50 flex flex-col items-center justify-center overflow-hidden opacity-0 pointer-events-none transition-opacity duration-300 pt-24 sm:pt-28 md:pt-36 lg:pt-38 pb-12 sm:pb-16 font-inter"
    >
      {/* Ambient Background Glow */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] bg-accent/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-[25%] -right-[10%] w-[50vw] h-[50vw] bg-sky-500/10 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-[5%] left-[20%] w-[35vw] h-[35vw] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        
        {/* Precision Grid Backdrop */}
        <div 
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #0F172A 1px, transparent 0)`,
            backgroundSize: '36px 36px'
          }}
        />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 w-full max-w-7xl px-4 sm:px-6 md:px-12 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
        
        {/* Left Column: Authoritative Typography, Overview & CTAs */}
        <div ref={contentRef} className="lg:col-span-7 flex flex-col items-start space-y-5 sm:space-y-6 pt-2 lg:pt-0">
          
          {/* Status Badge */}
          <div className="hero-reveal-up inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-blue-50/95 border border-blue-200/90 shadow-2xs backdrop-blur-sm">
            <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
            <span className="text-[10px] sm:text-[11px] md:text-xs text-accent uppercase tracking-wider font-bold">
              Chartered Accountant-Led Credit Training
            </span>
          </div>

          {/* Master Headline */}
          <div className="flex flex-col w-full space-y-1">
            <h1 className="hero-reveal-up text-2xl sm:text-3xl md:text-4xl lg:text-[2.45rem] xl:text-[2.75rem] text-slate-900 font-black leading-[1.2] tracking-tight">
              Build a Career in Corporate Loan & Credit Analysis
              <span className="block text-accent mt-1">
                Guided by Real Banking Experience
              </span>
            </h1>
          </div>
          
          {/* Sub-headline */}
          <p className="hero-reveal-up text-xs sm:text-sm md:text-[15px] text-slate-600 max-w-2xl leading-relaxed font-normal">
            Divyam Fincap Services trains banking, finance and credit professionals in the practical assessment, structuring and sanctioning of Corporate Loans, using the same methods and judgement applied inside a bank&apos;s credit desk. Our approach is built on documented industry experience, not general theory, and is designed for professionals who intend to work, or advance, in Banking, Credit Analysis, Corporate Finance and Loan Advisory.
          </p>

          {/* Primary Action Buttons */}
          <div className="hero-reveal-up pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full max-w-2xl">
            <button 
              onClick={() => navigate('/course-detail/corporate-loan-and-credit-analysis-mastery-course')}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-6 py-3.5 sm:h-[50px] rounded-xl bg-accent text-white text-xs sm:text-[13px] font-bold uppercase tracking-wider hover:bg-[#00285c] hover:shadow-lg active:scale-95 transition-all shadow-accent-soft cursor-pointer text-center whitespace-nowrap group"
            >
              <span>Enroll in Mastery Course</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="stroke-white group-hover:translate-x-1 transition-transform flex-shrink-0">
                <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2.5 px-6 py-3.5 sm:h-[50px] rounded-xl text-xs sm:text-[13px] font-bold uppercase tracking-wider border-2 border-slate-300 text-slate-800 bg-white hover:bg-slate-50 hover:border-accent active:scale-95 transition-all shadow-2xs cursor-pointer text-center whitespace-nowrap"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent flex-shrink-0">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>Speak with CA Arpit Suresh Kabra</span>
            </button>
          </div>

          {/* Credibility Line Beneath Hero */}
          <div className="hero-reveal-up pt-1 w-full max-w-2xl">
            <div className="flex items-start sm:items-center gap-3 p-3 sm:p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 shadow-2xs">
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-accent text-white flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-0 shadow-xs">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-800 font-medium leading-snug">
                Delivered by a <span className="font-bold text-slate-950">Qualified Chartered Accountant</span> and <span className="font-bold text-slate-950">former banking professional</span> with direct experience executing corporate loan transactions in excess of <span className="font-bold text-accent">Rs. 15,000 crore</span> during last 15 years.
              </p>
            </div>
          </div>

        </div>

        {/* Right Column: Founder Executive Card */}
        <div className="lg:col-span-5 relative w-full flex items-center justify-center mt-4 sm:mt-6 lg:mt-0">
          
          {/* Ambient Backdrop */}
          <div className="absolute w-[260px] sm:w-[340px] md:w-[400px] h-[260px] sm:h-[340px] md:h-[400px] rounded-full bg-gradient-to-tr from-blue-100/60 to-sky-50/40 border border-blue-200/50 -z-10 blur-xl" />
          
          {/* Executive Portrait Card */}
          <div 
            ref={imageRef}
            className="w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[380px] aspect-[4/5] rounded-3xl overflow-hidden bg-slate-900 border-2 border-white shadow-2xl relative group"
          >
            <img 
              src="/Arpit.png" 
              alt="CA Arpit Suresh Kabra - Founder & Lead Instructor" 
              className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
            />
            {/* Glass Overlay Tag */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-4 sm:p-5 text-white">
              <span className="text-[9px] sm:text-[10px] font-bold text-amber-300 uppercase tracking-widest block mb-0.5">
                Qualified Chartered Accountant & Former Banker
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white leading-tight">CA Arpit Suresh Kabra</h3>
              <p className="text-[11px] sm:text-xs text-blue-200 mt-0.5">Ex-IDBI Capital • Edelweiss • ICICI Bank • EPL Ltd</p>
              <div className="mt-2 pt-2 border-t border-white/15 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-300 font-medium">
                <span className="text-amber-300 font-bold">15+ Yrs Industry Experience</span>
                <span className="text-blue-100">₹15,000 Cr+ Executed</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </section>
  )
}

export default Hero
