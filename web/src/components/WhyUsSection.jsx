import React from 'react'

const WhyUsSection = () => {
  const principles = [
    'Instruction delivered by a Chartered Accountant and former banker with direct, verifiable transaction experience, rather than a generalist trainer',
    'A curriculum drawn from actual bank practice — including approved and declined / rejected case studies examined in full',
    'Structured assessment templates and calculators consistent with those used within institutional credit teams',
    'Small live cohorts, allowing individual queries to be addressed directly rather than through generic responses',
    'A programme specifically designed for the transition from retail banking, operations or academic backgrounds into Corporate Loan & Credit Analysis roles – whether in Relationship Manager or Credit or Advisor role or in house Fund raising team of the borrower.'
  ]

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto mb-8 sm:mb-10 space-y-3">
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
            Why Professionals Choose Divyam Fincap Services
          </h2>

          <p className="font-inter text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl font-normal">
            Our training is built on a straightforward premise: the professionals who succeed in Corporate Loan and Credit Analysis roles are those who can apply sound judgement under real conditions, not simply recall definitions. Accordingly, our programme is structured around the following principles:
          </p>
        </div>

        {/* 5 Principles List / Cards */}
        <div className="space-y-3.5 sm:space-y-4">
          {principles.map((principle, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs"
            >
              <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
              <p className="font-inter text-sm sm:text-base text-slate-800 leading-relaxed font-normal">
                {principle}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default WhyUsSection
