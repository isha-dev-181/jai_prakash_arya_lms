import React from 'react'

const IntendedParticipantsSection = () => {
  const participants = [
    'Retail loan banking professionals and advisors seeking to move into corporate credit loan & credit analysis roles',
    'Banking professionals currently in back-office or operations functions and seeking to move into corporate loan and credit analysis roles',
    'Graduates, fresher MBAs and Chartered Accountants, seeking to enter the banking and finance sector',
    'Treasury professionals responsible for a company\'s borrowing relationships',
    'Any professional with a genuine interest in Corporate Loan and Credit Analysis as a career direction'
  ]

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        <div className="space-y-4 mb-8">
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Intended Participants
          </h2>
          <p className="font-inter text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            This programme has been designed for the following categories of professionals:
          </p>
        </div>

        <div className="space-y-3">
          {participants.map((item, index) => (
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

export default IntendedParticipantsSection
