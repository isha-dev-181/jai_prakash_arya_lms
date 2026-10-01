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

  return (
    <section className="py-14 sm:py-20 md:py-24 bg-white relative overflow-hidden border-t border-slate-200/80">
      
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
        <div>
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

      </div>
    </section>
  )
}

export default AboutPreviewSection
