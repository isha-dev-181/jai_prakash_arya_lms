import React from 'react'

const CommonQuestionsSection = () => {
  const faqs = [
    {
      q: 'Is prior experience in banking or finance required to join this course?',
      a: 'No prior experience is required. The curriculum begins with the fundamentals of each loan product and is suitable for professionals from any profile or academic backgrounds. Only eagerness and willingness to learn is a pre-requisite'
    },
    {
      q: 'Are the sessions conducted live or delivered as pre-recorded content?',
      a: 'All sessions are conducted live with six months of recording access provided for later reference.'
    },
    {
      q: 'What is included beyond the live sessions?',
      isList: true,
      intro: 'Participants receive apart from live sessions:',
      items: [
        '6 months recording of live sessions',
        'Live Q&A session at regular intervals',
        'Inner Circle Whatsapp community access of Loan professionals',
        'CC assessment Templates',
        'LC assessment Templates',
        'BG assessment Templates',
        'Ratio calculator',
        'Pass your Corporate Loan and Credit Analysis profile interview kit',
        'Toolkit for initial discussion with clients / borrowers / lenders',
        'Placement support'
      ]
    }
  ]

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        <div className="space-y-4 mb-8">
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Common Questions
          </h2>
        </div>

        <div className="space-y-5">
          {faqs.map((faq, index) => (
            <div 
              key={index}
              className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 sm:p-7 space-y-3 shadow-xs"
            >
              <h3 className="font-inter text-base sm:text-lg font-bold text-slate-900 leading-snug">
                Q. {faq.q}
              </h3>
              
              {!faq.isList ? (
                <p className="font-inter text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                  <span className="font-bold text-slate-900">A.</span> {faq.a}
                </p>
              ) : (
                <div className="space-y-2.5">
                  <p className="font-inter text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                    <span className="font-bold text-slate-900">A.</span> {faq.intro}
                  </p>
                  <ul className="space-y-1.5 pl-6 list-alpha font-inter text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                    {faq.items.map((item, i) => (
                      <li key={i} className="list-[lower-alpha]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default CommonQuestionsSection
