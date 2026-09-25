import React from 'react'
import { Link } from 'react-router-dom'
import DivyamLogo from './DivyamLogo'
import ScrollStack, { ScrollStackItem } from './ScrollStack'

const AboutPreviewSection = () => {
  const serviceCards = [
    {
      id: '01',
      img: '/card_img/fd1.png',
      title: 'Fund Raising',
      subtitle: 'Debt Syndication & Structured Credit',
      desc: 'With deep expertise across multiple verticals of finance and treasury operations, Arpit has worked with over 150 corporates and successfully executed transactions ranging from Rs. 30 million to Rs. 14,000 million, with extensive experience in debt syndication and structured credit solutions.',
      highlights: ['150+ Corporates Advised', '₹30M – ₹14,000M Deal Size', 'Structured Debt Solutions'],
      bgAccent: 'from-blue-50/50 to-indigo-50/30'
    },
    {
      id: '02',
      img: '/card_img/fd2.png',
      title: 'Other Financial Advisory Services',
      subtitle: 'Virtual CFO & Strategic Advisory',
      desc: 'Beyond fund raising, Arpit offers comprehensive support across critical financial functions, acting as a strategic partner to businesses at various stages of growth. His expertise includes CFO services, covering financial planning, cash flow management, and strategic advisory.',
      highlights: ['Virtual CFO Leadership', 'Cash Flow & Working Capital', 'Strategic Growth Planning'],
      bgAccent: 'from-sky-50/50 to-cyan-50/30'
    },
    {
      id: '03',
      img: '/card_img/fd3.png',
      title: 'Wealth Management & Investment Solutions',
      subtitle: 'Capital Preservation & Multi-Asset Growth',
      desc: 'Leveraging his treasury and capital markets experience, Arpit supports individuals and corporates in wealth creation, preservation, and strategic asset allocation. The approach focuses on aligning investment decisions with long-term financial goals.',
      highlights: ['Custom Asset Allocation', 'Capital Preservation', 'Institutional Treasury Rigor'],
      bgAccent: 'from-amber-50/50 to-orange-50/30'
    }
  ]

  const institutions = [
    'IDBI Capital Market Services Ltd',
    'Edelweiss Financial Services Ltd',
    'ICICI Bank Limited',
    'EPL Ltd'
  ]

  return (
    <section className="py-14 sm:py-20 md:py-28 bg-gradient-to-b from-white via-slate-50 to-white relative overflow-hidden border-t border-slate-200/80">
      
      {/* Ambient background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-sky-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* SECTION HEADER */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-[10px] sm:text-xs font-bold uppercase tracking-widest shadow-2xs">
            <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
            <span>Comprehensive Financial Solutions</span>
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Tailored Advisory for Every Stage of Growth
          </h2>

          <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
            Divyam Fincap Services delivers structured, scalable, and result-oriented financial outcomes across the entire lifecycle—from raising institutional capital to managing and growing wealth.
          </p>
        </div>

        {/* SCROLL STACK: 3 ROW-WISE STACKING SERVICE CARDS */}
        <div className="mb-14 sm:mb-20">
          <ScrollStack
            useWindowScroll={true}
            itemDistance={40}
            itemScale={0.03}
            itemStackDistance={18}
            stackPosition="15%"
            scaleEndPosition="5%"
            baseScale={0.92}
          >
            {serviceCards.map((card) => (
              <ScrollStackItem
                key={card.id}
                itemClassName="bg-white border border-slate-200/90 hover:border-accent/40 transition-all duration-300 shadow-[0_12px_40px_rgba(0,0,0,0.06)] p-5 sm:p-7 md:p-9"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 md:gap-8 items-center">
                  
                  {/* Left Column: Image & Badge */}
                  <div className="md:col-span-4 flex flex-row md:flex-col items-center justify-between md:justify-center gap-3 sm:gap-4 p-3.5 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/60 border border-slate-100">
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 flex items-center justify-center p-2">
                      <img
                        src={card.img}
                        alt={card.title}
                        className="w-full h-full object-contain drop-shadow-sm hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-inter text-[10px] sm:text-xs font-black px-2.5 sm:px-3 py-1 rounded-full bg-accent text-white shadow-2xs">
                        MODULE {card.id}
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Title, Subtitle, Description & Badges */}
                  <div className="md:col-span-8 flex flex-col justify-between space-y-3 sm:space-y-4">
                    <div className="space-y-1">
                      <p className="font-inter text-[11px] sm:text-xs font-bold text-accent uppercase tracking-wider">
                        {card.subtitle}
                      </p>
                      <h3 className="font-inter text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
                        {card.title}
                      </h3>
                    </div>

                    <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
                      {card.desc}
                    </p>

                    {/* Bullet Highlights */}
                    <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-1">
                      {card.highlights.map((h, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] sm:text-xs font-semibold text-slate-700"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                          {h}
                        </span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="pt-3 sm:pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <Link
                        to="/about"
                        className="inline-flex items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm font-bold text-accent hover:text-blue-800 transition-colors group py-1"
                      >
                        <span>Explore Advisory Scope</span>
                        <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation', { detail: { service: card.title } }))}
                        className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-accent text-white text-xs font-bold tracking-wide transition-colors shadow-2xs cursor-pointer text-center"
                      >
                        Inquire Now →
                      </button>
                    </div>
                  </div>

                </div>
              </ScrollStackItem>
            ))}
          </ScrollStack>
        </div>

        {/* FOUNDER PROFILE SPOTLIGHT BANNER */}
        <div className="bg-gradient-to-br from-[#001c40] via-[#003375] to-[#001738] rounded-3xl text-white p-6 sm:p-8 md:p-12 lg:p-14 shadow-2xl relative overflow-hidden">
          {/* Subtle Ambient Shapes */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-sky-400/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
            
            {/* Founder Avatar & Tag */}
            <div className="lg:col-span-4 flex flex-col items-center text-center space-y-3 sm:space-y-4">
              <div className="relative w-40 h-40 sm:w-48 sm:h-48 md:w-56 md:h-56 rounded-3xl overflow-hidden border-2 border-white/20 shadow-xl bg-slate-900">
                <img
                  src="/Arpit.png"
                  alt="CA Arpit S. Kabra - Founder"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-2.5 sm:p-3">
                  <span className="font-inter text-[9px] sm:text-[10px] font-bold text-amber-300 tracking-wider uppercase">
                    Chartered Accountant
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-inter text-lg sm:text-xl font-bold text-white">CA Arpit S. Kabra</h4>
                <p className="font-inter text-xs text-blue-200">Founder & Managing Partner</p>
                <p className="font-inter text-[11px] text-amber-300 mt-0.5 font-semibold">15+ Years in Finance & Treasury</p>
              </div>
            </div>

            {/* Narrative & Institutional Heritage */}
            <div className="lg:col-span-8 space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] sm:text-xs font-bold text-amber-300 uppercase tracking-wider">
                <span>About Founder</span>
              </div>

              <h3 className="font-inter text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-snug">
                Institutional-Level Expertise with a Relationship-Driven Approach
              </h3>

              <p className="font-inter text-xs sm:text-sm md:text-base text-blue-100 leading-relaxed font-normal">
                Led by <strong className="text-white font-bold">CA Arpit S. Kabra</strong>, a qualified Chartered Accountant with over 15 years of experience in the Finance and Treasury domain, Divyam Fincap Services is built on a strong foundation of delivering structured and outcome-driven financial solutions.
              </p>

              {/* Marquee Institutions Grid */}
              <div className="pt-1 sm:pt-2">
                <p className="font-inter text-[11px] sm:text-xs font-bold text-blue-200 uppercase tracking-wider mb-2">
                  Prior Leadership & Institutional Pedigree:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                  {institutions.map((inst, i) => (
                    <div
                      key={i}
                      className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl px-3.5 py-2 sm:px-4 sm:py-2.5 flex items-center gap-2 text-xs font-bold text-white"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span className="truncate">{inst}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Link */}
              <div className="pt-2 sm:pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <Link
                  to="/about"
                  className="bg-white text-slate-900 hover:bg-blue-50 font-bold px-6 py-2.5 rounded-full font-inter text-xs uppercase tracking-wider transition-all shadow-md text-center"
                >
                  Read Full Profile & About Us
                </Link>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation', { detail: { service: 'Senior Corporate Advisory & Treasury' } }))}
                  className="text-xs font-bold text-blue-200 hover:text-white transition-colors cursor-pointer text-center py-1"
                >
                  Schedule Strategic Call →
                </button>
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  )
}

export default AboutPreviewSection
