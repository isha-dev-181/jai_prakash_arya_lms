import React from 'react'

const IndustryChallengeSection = () => {
  const challenges = [
    'Extended tenure in retail lending that does not translate into corporate loan and credit analysis competency',
    'Limited exposure to client-facing credit decisions while working in back-office functions',
    'Uncertainty in preparing or interpreting a Credit Monitoring Arrangement (CMA) report',
    'Lack of expertise in preparation of Credit Appraisal Memorandum / Note',
    'A lack of confidence in formal interviews for Corporate Loan and Credit Analyst positions',
    'Limited practical experience in structured discussions with clients and senior bank officials',
    'Fragmented, self-directed learning without access to a practising mentor'
  ]

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        <div className="space-y-4 mb-8">
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            A Recognised Industry Challenge
          </h2>
          <p className="font-inter text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            Across the banking sector, a consistent pattern limits career progression for otherwise capable professionals. This programme has been designed specifically to address the following, commonly reported obstacles:
          </p>
        </div>

        <div className="space-y-3 mb-8">
          {challenges.map((item, index) => (
            <div 
              key={index}
              className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs"
            >
              <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
              <p className="font-inter text-sm sm:text-base text-slate-800 leading-relaxed font-normal">
                {item}
              </p>
            </div>
          ))}
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80">
          <p className="font-inter text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
            The curriculum is structured to address each of these points directly, through documented case studies and applied practice.
          </p>
        </div>

      </div>
    </section>
  )
}

export default IndustryChallengeSection
