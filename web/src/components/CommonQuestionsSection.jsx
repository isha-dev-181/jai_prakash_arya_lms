import React, { useState } from 'react'
import DivyamLogo from './DivyamLogo'

const CommonQuestionsSection = () => {
  const [openIndex, setOpenIndex] = useState(0)

  const faqs = [
    {
      id: 'exp',
      q: 'Is prior experience in banking or finance required to join this course?',
      a: 'No prior experience is required. The curriculum begins with the fundamentals of each loan product and is suitable for professionals from any profile or academic backgrounds. Only eagerness and willingness to learn is a pre-requisite.'
    },
    {
      id: 'format',
      q: 'Are the sessions conducted live or delivered as pre-recorded content?',
      a: 'All sessions are conducted live, instructor-led with interactive discussion, real-time Q&A, and live desk case reviews. Six months of high-definition recording access is provided for ongoing reference and revision.'
    },
    {
      id: 'inclusions',
      q: 'What is included beyond the live sessions?',
      isList: true,
      intro: 'Participants receive the comprehensive institutional asset pack alongside the live sessions:',
      items: [
        '6 Months access to live session recordings',
        'Live Q&A session at regular intervals with CA Arpit Suresh Kabra',
        'Inner Circle WhatsApp community access for peer discussion and market updates',
        'Cash Credit (CC) assessment templates & Drawing Power (DP) models',
        'Letter of Credit (LC) limit assessment models',
        'Bank Guarantee (BG) assessment templates',
        'Credit appraisal & financial ratio calculator models',
        'Pass your Corporate Loan & Credit Analyst profile interview kit',
        'Toolkit for initial discussion with clients / borrowers / lenders',
        'Direct career advisory & placement assistance'
      ]
    },
    {
      id: 'certification',
      q: 'Will I receive a certificate upon completion of the course?',
      a: 'Yes. Upon active completion of the sessions and practical assignments, participants receive a verifiable Certificate of Completion in Corporate Loan and Credit Analysis from Divyam Fincap Services.'
    },
    {
      id: 'upgrade',
      q: 'Can I register for the introductory trial session first?',
      a: 'Yes. You can enrol for the introductory live session for Rs. 99 only. If you wish to continue with the full mastery programme, you can upgrade seamlessly.'
    }
  ]

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? -1 : index)
  }

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-white relative overflow-hidden border-t border-slate-200/80">
      
      {/* Subtle Ambient Background Gradients */}
      <div className="absolute top-0 right-10 w-80 h-80 bg-blue-50/50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-sky-50/50 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-[11px] font-bold uppercase tracking-widest shadow-2xs">
            <DivyamLogo size="w-3.5 h-3.5" rounded="rounded-xs" />
            <span>Got Questions? We Have Answers</span>
          </div>

          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Frequently Asked Questions
          </h2>

          <p className="font-inter text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
            Everything you need to know about the mastery programme, curriculum structure, recordings access, and enrolment.
          </p>
        </div>

        {/* Interactive Accordion List */}
        <div className="space-y-3.5 sm:space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index

            return (
              <div
                key={faq.id || index}
                className={`border rounded-2xl transition-all duration-200 overflow-hidden shadow-2xs ${
                  isOpen 
                    ? 'bg-slate-50/80 border-accent/40 shadow-sm' 
                    : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/40'
                }`}
              >
                {/* Question Trigger */}
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full text-left p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 cursor-pointer select-none group"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <span className={`text-xs sm:text-sm font-black px-2.5 py-1 rounded-lg shrink-0 transition-colors ${
                      isOpen 
                        ? 'bg-accent text-white' 
                        : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                    }`}>
                      Q{index + 1}
                    </span>
                    <h3 className={`font-inter text-sm sm:text-base md:text-lg font-bold leading-snug transition-colors ${
                      isOpen ? 'text-accent' : 'text-slate-900 group-hover:text-accent'
                    }`}>
                      {faq.q}
                    </h3>
                  </div>

                  {/* Rotating Chevron Indicator */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200 ${
                    isOpen 
                      ? 'bg-accent text-white border-accent rotate-180' 
                      : 'bg-slate-100 text-slate-500 border-slate-200 group-hover:bg-slate-200'
                  }`}>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </div>
                </button>

                {/* Animated / Rendered Answer Drawer */}
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-slate-200/60 bg-white">
                    {!faq.isList ? (
                      <p className="font-inter text-xs sm:text-sm md:text-[15px] text-slate-700 leading-relaxed font-normal">
                        {faq.a}
                      </p>
                    ) : (
                      <div className="space-y-3 pt-1">
                        <p className="font-inter text-xs sm:text-sm md:text-[15px] text-slate-800 font-semibold leading-relaxed">
                          {faq.intro}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {faq.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-800 font-medium"
                            >
                              <span className="text-accent font-bold mt-0.5 shrink-0">✓</span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Bottom Consultation Card */}
        <div className="mt-10 sm:mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl border border-slate-800">
          <div className="space-y-1.5 text-center sm:text-left">
            <span className="text-[10px] sm:text-xs font-bold text-amber-300 uppercase tracking-widest block">
              Personalized Career Guidance
            </span>
            <h4 className="text-lg sm:text-xl font-bold text-white">
              Have a specific question regarding your background?
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 font-normal max-w-xl leading-relaxed">
              Speak directly with CA Arpit Suresh Kabra to determine programme suitability before enrolling.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
            className="px-6 py-3 rounded-xl bg-accent hover:bg-blue-600 text-white text-xs sm:text-sm font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 shrink-0 cursor-pointer text-center"
          >
            Speak with Lead Trainer →
          </button>
        </div>

      </div>
    </section>
  )
}

export default CommonQuestionsSection
