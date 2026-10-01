import React from 'react'
import { Link } from 'react-router-dom'

const ProgrammeSection = () => {
  const details = [
    {
      label: 'Batch commencement',
      value: '8th August 2026'
    },
    {
      label: 'Schedule',
      value: 'Saturday and Sunday, 10:00 AM to 12:30 PM'
    },
    {
      label: 'Duration',
      value: '6 live sessions, with 6 months of recording access provided'
    },
    {
      label: 'Programme fee',
      value: 'Rs. 2,999. First session available at nominal fee of Rs. 99 only'
    }
  ]

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        <div className="bg-slate-50 border border-slate-200/90 rounded-3xl p-6 sm:p-8 md:p-12 space-y-6">
          
          <div className="space-y-2">
            <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              The Programme
            </h2>
            <h3 className="font-inter text-lg sm:text-xl font-bold text-accent">
              Corporate Loan and Credit Analysis Mastery Course
            </h3>
          </div>

          <p className="font-inter text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
            A comprehensive live, instructor-led programme covering the assessment and structuring of Cash Credit, Overdraft, Letter of Credit, Bank Guarantee, Term Loans, Project Finance, and Loan Against Property / Lease Rental Discounting, together with CMA preparation, ratio analysis, and documented case studies. The programme is intended to ensure participants become capable of independently assessing a corporate loan proposal and presenting their assessment with confidence in a professional setting.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            {details.map((item, index) => (
              <div 
                key={index}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3 shadow-xs"
              >
                <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
                <div>
                  <span className="font-inter text-xs font-bold text-slate-500 block uppercase tracking-wider mb-0.5">
                    {item.label}
                  </span>
                  <p className="font-inter text-sm font-semibold text-slate-900 leading-snug">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              to="/course-detail/corporate-loan-and-credit-analysis-mastery-course"
              className="inline-flex items-center gap-1.5 font-inter text-sm font-bold text-accent hover:text-blue-800 hover:underline transition-all"
            >
              <span>Complete curriculum and terms available on the Course Details page.</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

        </div>

      </div>
    </section>
  )
}

export default ProgrammeSection
