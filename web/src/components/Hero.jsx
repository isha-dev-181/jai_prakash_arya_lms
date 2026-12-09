import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'

const Hero = ({ isLoaded }) => {
  const containerRef = useRef(null)
  const contentRef = useRef(null)
  const bgRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoaded) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out', duration: 1.4 }
      })

      gsap.to(containerRef.current, { opacity: 1, pointerEvents: 'auto', duration: 0.1 })
      gsap.set('.hero-reveal-up', { y: 30, opacity: 0 })
      gsap.set(bgRef.current, { scale: 1.03, opacity: 0 })

      tl.to(bgRef.current, { scale: 1, opacity: 1, duration: 1.8 })
        .to('.hero-reveal-up', { y: 0, opacity: 1, stagger: 0.08 }, '-=1.5')
    }, containerRef)

    return () => ctx.revert()
  }, [isLoaded])

  return (
    <section
      ref={containerRef}
      className="relative min-h-[82vh] bg-[#F3F6FB] flex flex-col items-center justify-center overflow-hidden opacity-0 pointer-events-none transition-opacity duration-300 pt-32 sm:pt-36 md:pt-40 pb-14 sm:pb-20 font-inter"
    >
      {/* Background Image & Readability Overlay (scaled slightly to crop bottom-right watermark) */}
      <div ref={bgRef} className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src="/hero-bg.jpg"
          alt="Learn, Grow, Lead — Academic & Leadership Background"
          className="w-full h-full object-cover object-right scale-[1.08] origin-top-right opacity-95"
        />
        {/* Subtle left-side wash for crisp text contrast on all screen sizes */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#F3F6FB]/95 via-[#F3F6FB]/75 to-transparent lg:via-[#F3F6FB]/50" />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 w-full max-w-7xl px-4 sm:px-6 md:px-12 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Headline, Supporting Copy & Pill CTAs */}
        <div ref={contentRef} className="lg:col-span-7 flex flex-col items-start space-y-5 sm:space-y-6 pt-2 lg:pt-0">
          
          {/* Master Headline matching reference */}
          <h1 className="hero-reveal-up text-3xl sm:text-4xl md:text-5xl lg:text-[3.1rem] xl:text-[3.35rem] text-[#0B315B] font-black leading-[1.14] tracking-tight">
            Guided by Real Experience.
            <span className="block mt-1">
              Driven by{' '}
              <span className="relative inline-block text-[#D6A63D]">
                Purpose.
                <svg
                  className="absolute -bottom-2 left-0 w-full h-3 text-[#D6A63D]"
                  viewBox="0 0 200 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 9.5C55 2.5 145 2.5 198 9.5"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>
          
          {/* Sub-headline */}
          <p className="hero-reveal-up text-sm sm:text-base md:text-[17px] text-[#344054] max-w-xl leading-relaxed font-normal">
            Empowering students, youth and professionals to build confidence, achieve goals and lead meaningful lives through education, mentoring and practical guidance.
          </p>

          {/* Primary Pill Action Buttons */}
          <div className="hero-reveal-up pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full max-w-2xl">
            <button 
              onClick={() => navigate('/courses')}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#0B315B] text-white text-xs sm:text-sm font-bold tracking-wide hover:bg-[#14559A] hover:shadow-lg active:scale-95 transition-all shadow-accent-soft cursor-pointer whitespace-nowrap group"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-white shrink-0">
                <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zm0 14.5L4.5 13.4V17c0 2.21 3.36 4 7.5 4s7.5-1.79 7.5-4v-3.6L12 17.5z" />
              </svg>
              <span>Explore Programs</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="stroke-white group-hover:translate-x-1 transition-transform shrink-0">
                <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold tracking-wide border-2 border-[#D6A63D] text-[#0B315B] bg-white hover:bg-[#F3F6FB] hover:border-[#0B315B] active:scale-95 transition-all shadow-2xs cursor-pointer whitespace-nowrap"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#D6A63D] shrink-0">
                <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Book a Mentoring Session</span>
            </button>
          </div>

        </div>

      </div>
    </section>
  )
}

export default Hero
