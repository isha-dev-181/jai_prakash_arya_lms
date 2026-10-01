import React from 'react'

const ProfessionalCredentials = () => {
  const stats = [
    {
      metric: 'Rs. 15,000 Cr+',
      title: 'Loan Transactions Executed'
    },
    {
      metric: 'Rs. 3,000 Cr+',
      title: 'Aggregate Revenue Overseen (in CFO Office)'
    },
    {
      metric: 'Rs. 300 Cr+',
      title: 'Investments Managed'
    }
  ]

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-12 space-y-3">
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
            Professional Credentials at a Glance
          </h2>

          <p className="font-inter text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            A factual, evidence-led summary of the trainer&apos;s professional record, presented plainly rather than promotionally, so a visitor can independently judge the credibility of the training on offer.
          </p>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-8 sm:mb-10">
          {stats.map((stat, idx) => (
            <div 
              key={idx}
              className="bg-slate-50 border border-slate-200/90 rounded-2xl p-6 sm:p-8 text-center space-y-2 shadow-xs"
            >
              <div className="font-inter text-3xl sm:text-4xl font-black text-accent tracking-tight">
                {stat.metric}
              </div>
              <h3 className="font-inter text-sm sm:text-base font-bold text-slate-800 leading-snug">
                {stat.title}
              </h3>
            </div>
          ))}
        </div>

        {/* Prior Experience & Transaction Text Block */}
        <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-3">
          <p className="font-inter text-sm sm:text-base text-slate-700 leading-relaxed">
            <strong className="text-slate-900 font-bold">Prior institutional experience:</strong> IDBI Capital Market Services Ltd, Edelweiss, ICICI Bank and EPL Ltd. Have experience of executing debt transactions with PSU banks, Private Banks, Foreign Banks and NBFCs.
          </p>
        </div>

      </div>
    </section>
  )
}

export default ProfessionalCredentials
