import React from 'react'

const DistinguishingFeaturesSection = () => {
  const points = [
    'Instruction from a practitioner with experience on all sides of a credit transaction — as a banker assessing loans, as a advisor arranginf loans for borrowers and as a Treasury Leader raising Debt for borrowers',
    'A curriculum built around fully worked case studies — approved and declined / rejected — rather than illustrative examples alone',
    'An emphasis on applied judgement: identifying the appropriate loan product for a given business circumstance',
    'Assessment templates and calculators intended for direct professional use following completion of the course',
    'Whataspp community to ask queries and remain updated on latest developments in banking and loan industry',
    '6 months recording available for revision'
  ]

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        <div className="space-y-4 mb-8">
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            What Distinguishes This Programme
          </h2>
        </div>

        <div className="space-y-3">
          {points.map((item, index) => (
            <div 
              key={index}
              className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs"
            >
              <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
              <p className="font-inter text-sm sm:text-base text-slate-800 leading-relaxed font-normal">
                {item}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default DistinguishingFeaturesSection
