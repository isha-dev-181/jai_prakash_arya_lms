import React from 'react'

const CREDIBILITY_ITEMS = [
  {
    icon: '/icons/cred-phd.png',
    line1: 'PhD in',
    line2: 'Political Science',
    alt: 'PhD in Political Science',
    scaleClass: 'scale-[1.3]'
  },
  {
    icon: '/icons/cred-25plus.png',
    line1: 'Years of',
    line2: 'Experience',
    alt: '25+ Years of Experience',
    scaleClass: 'scale-[1.08]'
  },
  {
    icon: '/icons/cred-leadership.png',
    line1: 'Academic &',
    line2: 'Institutional Leadership',
    alt: 'Academic & Institutional Leadership',
    scaleClass: 'scale-[1.08]'
  },
  {
    icon: '/icons/cred-youth.png',
    line1: 'Youth Development',
    line2: 'Expert',
    alt: 'Youth Development Expert',
    scaleClass: 'scale-[1.3]'
  }
]

const HeroCredibilityStrip = () => {
  return (
    <section className="relative z-20 -mt-8 sm:-mt-10 pb-8 sm:pb-10 px-4 sm:px-6 md:px-12 lg:px-16 font-inter">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg border border-[#0B315B]/10 px-5 sm:px-8 py-5 sm:py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-200/80 gap-5 lg:gap-0">
            {CREDIBILITY_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-start lg:justify-center gap-4 pt-3 first:pt-0 sm:pt-0 lg:px-5"
              >
                <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={item.icon}
                    alt={item.alt}
                    className={`w-full h-full object-contain ${item.scaleClass}`}
                  />
                </div>
                <div className="flex flex-col leading-snug">
                  <span className="text-xs sm:text-sm font-semibold text-[#0B315B]">
                    {item.line1}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#0B315B]">
                    {item.line2}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroCredibilityStrip
