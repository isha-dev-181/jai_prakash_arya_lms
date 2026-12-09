import React, { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import RollingText from './RollingText'
import { useTheme } from '../context/ThemeContext'
import { useLanguage } from '../context/LanguageContext'
import LanguageSelector from './LanguageSelector'
import JPALogo from './JPALogo'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const Navbar = ({ isLoaded }) => {
  const { token, user } = useSelector((state) => state.auth)
  const { theme } = useTheme()
  const { t } = useLanguage()
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const shutter1Ref = useRef(null)
  const shutter2Ref = useRef(null)
  const shutter3Ref = useRef(null)
  const line1Ref = useRef(null)
  const line2Ref = useRef(null)
  const line3Ref = useRef(null)

  const navLinks = [
    { key: 'home', name: 'Home', path: '/' },
    { key: 'aboutUs', name: 'About Us', path: '/about' },
    { key: 'ourCourses', name: 'Programs', path: '/courses' },
    { key: 'services', name: 'Mentoring', path: '/services' },
    // { key: 'forum', name: 'Forum', path: '/forum' },
    { key: 'news', name: 'Blog', path: '/news' },
    { key: 'contact', name: 'Contact', path: '/contact' },
  ]

  const socialLinks = [
    { name: 'YouTube', icon: 'M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z M10 15V9l6 3z', url: '#' },
    { name: 'Instagram', icon: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01', url: '#', isInsta: true },
    { name: 'X', icon: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154H7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298L17.61 20.644z', url: '#' },
    { name: 'Facebook', icon: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z', url: '#' }
  ]

  const navContainerRef = useRef(null)
  const innerNavRef = useRef(null)
  const logoRef = useRef(null)
  const linksWrapRef = useRef(null)
  const buttonsWrapRef = useRef(null)
  const pillRef = useRef(null)

  useEffect(() => {
    if (!isLoaded) return;

    const ctx = gsap.context(() => {
      const internalTl = gsap.timeline()

      // 1. Initial Entrance
      internalTl.fromTo(navContainerRef.current,
        { y: -15, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          autoAlpha: 1,
          pointerEvents: "auto",
          duration: 0.35,
          ease: 'power3.out'
        }
      )

      internalTl.fromTo(logoRef.current, { x: -4, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25 }, '-=0.15')
      internalTl.fromTo('.nav-link-item',
        { y: 3, opacity: 0, scale: 0.99 },
        { y: 0, opacity: 1, scale: 1, stagger: 0.02, duration: 0.35, ease: 'power3.out' },
        '-=0.15'
      )
      internalTl.fromTo(buttonsWrapRef.current, { x: 4, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25 }, '-=0.15')
    })

    return () => ctx.revert()
  }, [isLoaded])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(navContainerRef.current, {
        top: 0,
        left: 0,
        width: '100%',
        xPercent: 0,
        opacity: 1,
        autoAlpha: 1,
        pointerEvents: 'auto',
      })
    })

    return () => ctx.revert()
  }, [theme])

  const updatePillToActive = () => {
    if (!linksWrapRef.current || !pillRef.current) return
    const activeEl = linksWrapRef.current.querySelector('.active')
    if (activeEl) {
      gsap.to(pillRef.current, {
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        duration: 0.35,
        ease: 'power3.out',
        autoAlpha: 1
      })
    } else {
      gsap.to(pillRef.current, { autoAlpha: 0, duration: 0.3 })
    }
  }

  useEffect(() => {
    const timer = setTimeout(updatePillToActive, 50)
    return () => clearTimeout(timer)
  }, [location.pathname, t])

  // Floating Pill Highlight Logic
  const handleHover = (e) => {
    const { offsetLeft, offsetWidth } = e.currentTarget
    gsap.to(pillRef.current, {
      left: offsetLeft,
      width: offsetWidth,
      duration: 0.35,
      ease: 'power3.out',
      autoAlpha: 1
    })
  }

  const handleLeave = () => {
    updatePillToActive()
  }

  const tl = useRef(null)

  useEffect(() => {
    const contentWrap = document.getElementById('content-wrapper')
    const ctx = gsap.context(() => {
      tl.current = gsap.timeline({ paused: true, defaults: { duration: 1.1, ease: 'expo.inOut' } })

      // 1. Perspective Shift for Content
      tl.current.to(contentWrap, {
        scale: 0.85,
        rotateY: -10,
        x: '-15%',
        borderRadius: '2rem',
        pointerEvents: 'none',
      }, 0)

      // 2. Hide Site Navbar entirely
      tl.current.to(navContainerRef.current, { autoAlpha: 0, scale: 0.9, duration: 0.8 }, 0)

      // 3. Cascading Shutters
      tl.current.to(menuRef.current, { autoAlpha: 1, duration: 0 }, 0)
      tl.current.fromTo([shutter1Ref.current, shutter2Ref.current, shutter3Ref.current],
        { x: '100%' },
        { x: '0%', stagger: 0.1 },
        0
      )

      // 4. Menu Header Reveal
      tl.current.fromTo('.menu-header', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.8 }, 0.6)

      // 5. Staggered Menu Content
      tl.current.fromTo('.menu-item',
        { y: 40, opacity: 0, rotateX: -20, scale: 0.95, filter: 'blur(15px)' },
        { y: 0, opacity: 1, rotateX: 0, scale: 1, filter: 'blur(0px)', stagger: 0.1, duration: 1.2, ease: 'power3.out' },
        0.5
      )

      // 4. Background Shapes Reveal
      tl.current.fromTo('.bg-shape',
        { scale: 0.3, opacity: 0, rotate: -45 },
        { scale: 1, opacity: 0.12, rotate: 0, stagger: 0.15, duration: 1.5 },
        0.5
      )

      // 5. Staggered Menu Content (Materializing from void)
      tl.current.fromTo('.menu-item',
        { y: 40, opacity: 0, rotateX: -20, scale: 0.95, filter: 'blur(15px)' },
        { y: 0, opacity: 1, rotateX: 0, scale: 1, filter: 'blur(0px)', stagger: 0.12, duration: 1.2, ease: 'power3.out' },
        0.6
      )

      // Perpetual Float (independent of timeline)
      gsap.to('.bg-shape-float', {
        y: '30px',
        x: '15px',
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: { each: 0.8, from: 'random' }
      })
    })

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (isOpen) {
      tl.current.play()
    } else {
      tl.current.reverse()
    }
  }, [isOpen])

  const toggleMenu = () => setIsOpen(!isOpen)

  return (
    <>
      {/* Navbar Container: Full-width Top Utility Bar + Clean White Nav */}
      <nav
        ref={navContainerRef}
        className="fixed top-0 left-0 w-full z-[120] pointer-events-auto shadow-xs"
      >
        {/* Top Navy Utility Bar */}
        <div className="bg-[#0B315B] text-white text-xs sm:text-[13px] py-3 px-4 sm:px-6 md:px-10 lg:px-16 border-b border-white/10">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="inline-flex items-center gap-1.5 text-white">
                <svg className="w-3.5 h-3.5 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                </svg>
                <span>Almora, Uttarakhand, India</span>
              </span>
              <span className="hidden sm:inline text-white/40" aria-hidden="true">|</span>
              <a href="tel:+919412989559" className="hidden sm:inline-flex items-center gap-1.5 text-white hover:text-white/80 transition-colors">
                <svg className="w-3.5 h-3.5 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-2.2 2.2a15.053 15.053 0 0 1-6.59-6.59l2.2-2.21a.96.96 0 0 0 .25-1.01A11.36 11.36 0 0 1 8.57 3.9c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.52c0-.55-.45-1-.99-1z" />
                </svg>
                <span>+91-9412989559</span>
              </a>
              <span className="hidden md:inline text-white/40" aria-hidden="true">|</span>
              <a href="mailto:jpa.nyks@gmail.com" className="hidden md:inline-flex items-center gap-1.5 text-white hover:text-white/80 transition-colors">
                <svg className="w-3.5 h-3.5 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                </svg>
                <span>jpa.nyks@gmail.com</span>
              </a>
            </div>
            <div className="flex items-center gap-3.5">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  aria-label={social.name}
                  className="text-white hover:text-white/80 transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {social.isInsta ? (
                      <>
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <path d={social.icon} />
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </>
                    ) : (
                      <path d={social.icon} />
                    )}
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Main White Navigation Bar */}
        <div
          ref={innerNavRef}
          className="bg-white/98 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 md:px-10 lg:px-16 py-2.5"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <Link to="/" ref={logoRef} className="flex items-center hover:opacity-90 transition-opacity gap-3 text-[#0B315B] shrink-0 min-w-0 group">
              <JPALogo variant="icon" size="w-12 h-12 sm:w-14 sm:h-14" />
              <div className="hidden sm:flex flex-col">
                <span className="font-inter text-sm md:text-base font-black tracking-tight text-[#0B315B] leading-tight whitespace-nowrap">
                  Dr. Jai Prakash Arya
                </span>
                <span className="font-inter text-[9px] text-[#D6A63D] font-bold uppercase tracking-[0.14em] leading-none">
                  Learn. Grow. Lead.
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div
              ref={linksWrapRef}
              onMouseLeave={handleLeave}
              className="hidden xl:flex items-center gap-1 relative px-1 py-0.5"
            >
              <div
                ref={pillRef}
                className="hidden"
              />

              {navLinks.map((link) => (
                <NavLink
                  key={link.key}
                  to={link.path}
                  onMouseEnter={handleHover}
                  className={({ isActive }) =>
                    `nav-link-item px-4 py-2 rounded-full font-inter text-xs font-semibold transition-all duration-200 relative z-10 ${
                      isActive
                        ? 'bg-[#0B315B] text-white shadow-xs'
                        : 'text-[#344054] hover:text-[#0B315B] hover:bg-[#F3F6FB]'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </div>

            {/* Right Section: Gold Sign In Pill & Mobile Hamburger */}
            <div ref={buttonsWrapRef} className="flex items-center gap-2 sm:gap-3 shrink-0">
              <LanguageSelector className="hidden xl:inline-block" />

              <Link
                to={token || user ? "/dashboard" : "/login"}
                className="inline-flex items-center justify-center gap-2 bg-[#D6A63D] hover:bg-[#c5962e] text-[#0B315B] font-bold px-4 sm:px-5 py-2 rounded-full font-inter text-xs transition-all duration-200 hover:scale-[1.03] active:scale-95 shadow-xs whitespace-nowrap"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
                <span>{token || user ? t('dashboard') : 'Sign In'}</span>
              </Link>

              {/* Mobile / Tablet Menu Button */}
              <button
                onClick={toggleMenu}
                className="xl:hidden w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex flex-col items-center justify-center gap-[4px] relative z-[130] group hover:bg-[#F3F6FB] transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                <span ref={line1Ref} className="w-3.5 h-[2px] bg-[#0B315B] rounded-full" />
                <span ref={line2Ref} className="w-4.5 h-[2px] bg-[#0B315B] rounded-full" />
                <span ref={line3Ref} className="w-3.5 h-[2px] bg-[#0B315B] rounded-full" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Multilayered Cascading Menu Overlay */}
      <div
        ref={menuRef}
        className="fixed inset-0 z-[110] h-[100dvh] overflow-hidden opacity-0 invisible"
      >
        <div ref={shutter1Ref} className="absolute inset-0 bg-slate-50 translate-x-full" />
        <div ref={shutter2Ref} className="absolute inset-0 bg-blue-100/60 translate-x-full border-r border-blue-200/50 backdrop-blur-xl" />
        <div ref={shutter3Ref} className="absolute inset-0 bg-white translate-x-full overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] [background-size:200px_200px]" />

          {/* Internal Menu Header */}
          <header className="menu-header absolute top-0 left-0 w-full px-6 md:px-12 py-6 md:py-8 flex items-center justify-between z-50">
            <Link to="/" onClick={toggleMenu} className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <JPALogo variant="icon" size="w-12 h-12 sm:w-14 sm:h-14" />
              <div className="flex flex-col text-left">
                <span className="font-inter text-base sm:text-lg font-black tracking-tight text-[#0B315B] leading-tight">
                  Dr. Jai Prakash Arya
                </span>
                <span className="font-inter text-[10px] text-[#D6A63D] font-bold uppercase tracking-[0.14em] leading-none">
                  Learn. Grow. Lead.
                </span>
              </div>
            </Link>

            <button
              onClick={toggleMenu}
              className="group w-10 h-10 md:w-12 md:h-12 flex items-center justify-center relative hover:scale-110 active:scale-90 transition-transform cursor-pointer"
              aria-label="Close menu"
            >
              <div className="absolute inset-0 bg-slate-100 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300" />
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="relative transition-transform duration-500 group-hover:rotate-180">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-800" />
              </svg>
            </button>
          </header>

          <div className="relative z-10 flex flex-col items-center justify-center h-full gap-8 md:gap-14 px-6 text-center pt-24 md:pt-36 pb-10 overflow-y-auto">
            <div className="flex flex-col items-center gap-4 sm:gap-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.key}
                  to={link.path}
                  onClick={toggleMenu}
                  className={({ isActive }) =>
                    `menu-item font-inter text-2xl sm:text-3xl md:text-5xl font-bold transition-all duration-300 block ${isActive ? 'text-accent' : 'text-slate-800 opacity-60 hover:opacity-100 hover:tracking-wider'
                    }`
                  }
                >
                  <RollingText text={link.name} className="h-7 sm:h-9 md:h-14" />
                </NavLink>
              ))}
            </div>

            <div className="menu-item flex flex-col items-center gap-8 pt-2">
              <LanguageSelector />

              <div className="flex flex-col gap-6 items-center w-full px-4">
                <div className="flex gap-5 items-center justify-center">
                  {socialLinks.map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      className="group relative p-2"
                      aria-label={social.name}
                      onClick={toggleMenu}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-slate-500 hover:text-accent transition-all duration-300 hover:scale-110"
                      >
                        {social.isInsta ? (
                          <>
                            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                            <path d={social.icon} />
                            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                          </>
                        ) : (
                          <path d={social.icon} />
                        )}
                      </svg>
                    </a>
                  ))}
                </div>
                <div className="flex flex-col gap-1.5 items-center text-center w-full">
                  <p className="font-jetbrains text-[9px] tracking-[0.25em] text-[#D6A63D] uppercase whitespace-normal font-bold">Learn. Grow. Lead.</p>
                  <p className="font-jetbrains text-[8px] tracking-[0.1em] text-slate-500 uppercase whitespace-normal font-semibold">© 2026 Dr. Jai Prakash Arya</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Navbar
