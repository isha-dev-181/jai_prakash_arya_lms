import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  const socialLinks = [
    {
      name: 'Facebook',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
      url: '#'
    },
    {
      name: 'X',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154H7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298L17.61 20.644z" />
        </svg>
      ),
      url: '#'
    },
    {
      name: 'Instagram',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
      url: '#'
    },
    {
      name: 'YouTube',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
      url: '#'
    },
    {
      name: 'LinkedIn',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      ),
      url: '#'
    }
  ]

  const exploreLinks = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Courses', path: '/courses' },
    { label: 'Strategic Counseling', path: '/contact' },
    { label: 'Forum', path: '/forum' },
    { label: 'Gigs', path: '/gig' },
    { label: 'News', path: '/news' }
  ]

  const serviceLinks = [
    { label: 'Corporate Loan & Credit Training', path: '/services' },
    { label: 'Credit Assessment Expertise', path: '/services' },
    { label: 'Professional Development & Interview Prep', path: '/services' },
    { label: 'Post-Programme Support', path: '/services' },
    { label: 'Programme Process', path: '/services' },
    { label: 'Opportunity Board', path: '/gig' }
  ]

  const supportLinks = [
    { label: 'About Founder & Firm', path: '/about' },
    { label: 'Contact Us', path: '/contact' },
    { label: 'Terms & Conditions', path: '/contact' },
    { label: 'Privacy Policy', path: '/contact' },
    { label: 'Refund Policy', path: '/contact' }
  ]

  return (
    <footer className="relative w-full bg-[#060b13] text-white pt-16 md:pt-20 pb-10 px-6 sm:px-10 md:px-16 lg:px-20 border-t border-slate-800/80 overflow-hidden">
      
      {/* Ambient background glow */}
      <div className="absolute top-0 left-1/4 w-96 h-48 bg-blue-600/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-48 bg-sky-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* ── MAIN 4-COLUMN NAVIGATION & CONTACT GRID ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-slate-800/70">
          
          {/* Column 1: Real Logo Brand Info & Direct Contact Details */}
          <div className="lg:col-span-5 space-y-5">
            <Link to="/" className="inline-block group">
              <img
                src="/logo/divyam_logo.png"
                alt="Divyam Fincap Services - Your Trust Is Our Treasure"
                className="h-16 sm:h-20 w-auto object-contain filter drop-shadow-md hover:scale-105 transition-transform duration-300"
              />
            </Link>

            <p className="font-inter text-sm text-slate-400 leading-relaxed max-w-sm font-normal">
              Empowering businesses and individuals with structured capital solutions, institutional-level treasury expertise, and result-oriented wealth management.
            </p>

            {/* Direct Contact Info (Address, Mobile, Email) */}
            <div className="space-y-3 pt-2 text-xs font-inter text-slate-300">
              <div className="flex items-start gap-3">
                <svg className="w-4 h-4 text-[#d4a034] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                </svg>
                <span className="leading-relaxed text-slate-400">
                  6th Floor, 612, Vakratunda Corporate Park, Off Aarey Road, Near Udipi Vihar Hotel, Goregaon East, Mumbai- 400063, Maharashtra.
                </span>
              </div>

              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 text-[#d4a034] shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-2.2 2.2a15.053 15.053 0 0 1-6.59-6.59l2.2-2.21a.96.96 0 0 0 .25-1.01A11.36 11.36 0 0 1 8.57 3.9c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.52c0-.55-.45-1-.99-1z" />
                </svg>
                <a href="tel:+919820682991" className="text-slate-300 hover:text-white transition-colors font-medium">
                  +91-9820682991
                </a>
              </div>

              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 text-[#d4a034] shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                </svg>
                <a href="mailto:info@divyamfin.com" className="text-slate-300 hover:text-white transition-colors font-medium">
                  info@divyamfin.com
                </a>
              </div>
            </div>

            {/* Social Icons */}
            <div className="pt-2">
              <p className="font-inter text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                Connect With Us
              </p>
              <div className="flex items-center gap-2.5">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    aria-label={social.name}
                    className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500/60 hover:bg-slate-800/80 transition-all duration-200 shadow-sm"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: EXPLORE */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-inter text-xs font-black text-white uppercase tracking-widest">
              Explore
            </h4>
            <ul className="space-y-2.5 font-inter text-sm font-normal">
              {exploreLinks.map((item, idx) => (
                <li key={idx}>
                  <Link
                    to={item.path}
                    className="text-slate-400 hover:text-white transition-colors duration-200 block"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: SERVICES */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-inter text-xs font-black text-white uppercase tracking-widest">
              Services
            </h4>
            <ul className="space-y-2.5 font-inter text-sm font-normal">
              {serviceLinks.map((item, idx) => (
                <li key={idx}>
                  <Link
                    to={item.path}
                    className="text-slate-400 hover:text-white transition-colors duration-200 block"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: SUPPORT & COMPANY */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-inter text-xs font-black text-white uppercase tracking-widest">
              Support & Company
            </h4>
            <ul className="space-y-2.5 font-inter text-sm font-normal">
              {supportLinks.map((item, idx) => (
                <li key={idx}>
                  <Link
                    to={item.path}
                    className="text-slate-400 hover:text-white transition-colors duration-200 block"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── BOTTOM LEGAL & COPYRIGHT BAR ── */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-inter text-slate-400">
          <p className="text-center md:text-left">
            © 2026 Divyam Fincap Services. All rights reserved. &nbsp;•&nbsp; Where Ambition Meets Execution
          </p>

          <div className="flex items-center gap-4 sm:gap-6">
            <Link to="/contact" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span className="text-slate-600">•</span>
            <Link to="/contact" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
            <span className="text-slate-600">•</span>
            <Link to="/contact" className="hover:text-white transition-colors">
              Refund Policy
            </Link>
          </div>
        </div>

      </div>
    </footer>
  )
}

export default Footer
