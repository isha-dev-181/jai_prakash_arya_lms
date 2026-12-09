import React, { useState } from 'react'

const FAQS = [
  {
    id: 'who',
    q: 'Who are these learning programs and mentoring sessions designed for?',
    a: 'The programs are designed for school and college students, young professionals, aspiring leaders, and individuals seeking clarity in personal growth, academic planning, communication, and civic leadership.'
  },
  {
    id: 'format',
    q: 'How are the courses structured inside the learning platform?',
    a: 'Each program is organized into structured modules and individual lessons with clear learning objectives, practical reflection exercises, and progress tracking through your student dashboard.'
  },
  {
    id: 'mentoring',
    q: 'Can I book a one-on-one mentoring or counselling session with Dr. Arya?',
    a: 'Yes. You can submit a mentoring enquiry or request a session directly through the Mentoring page, Contact page, or the Book a Mentoring Session button.'
  },
  {
    id: 'background',
    q: 'What is Dr. Jai Prakash Arya’s academic and professional background?',
    a: 'Dr. Arya holds a PhD in Political Science (2020), qualified U-SET (2012), and brings over 25 years of experience across higher education, institutional leadership as Officiating Principal, and youth development with Nehru Yuva Kendra.'
  },
  {
    id: 'drafts',
    q: 'Are all curriculum outlines finalized or being actively expanded?',
    a: 'Initial curriculum outlines across the seven core programs are structured as guided foundations and are continuously refined and published by Dr. Arya through the platform.'
  }
]

const CommonQuestionsSection = () => {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-[#F3F6FB] relative overflow-hidden border-t border-[#0B315B]/10 font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          
          {/* Left Sticky Summary & Quick Mentoring Card */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-32">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-white text-[#0B315B] border border-[#0B315B]/15 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#D6A63D]" />
              Frequently Asked Questions
            </span>

            <h2 className="text-3xl sm:text-4xl font-black text-[#0B315B] tracking-tight leading-tight">
              Clear Answers Before You Begin
            </h2>

            <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
              Have questions about course structure, mentoring formats, or which program fits your academic or leadership goals?
            </p>

            <div className="bg-[#0B315B] text-white rounded-3xl p-6 space-y-3 shadow-lg">
              <p className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">
                Personal Guidance
              </p>
              <h3 className="text-lg font-bold leading-snug">
                Still unsure which track fits you best?
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Reach out directly for student counselling, career direction, or institutional workshop enquiries.
              </p>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation'))}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D6A63D] hover:bg-[#c5962e] text-[#0B315B] font-bold text-xs uppercase tracking-wide transition-colors cursor-pointer"
              >
                <span>Book a Mentoring Session</span>
              </button>
            </div>
          </div>

          {/* Right Accordion */}
          <div className="lg:col-span-7 space-y-3.5">
            {FAQS.map((faq, index) => {
              const isOpen = openIndex === index
              return (
                <div
                  key={faq.id}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'bg-white border-[#0B315B]/25 shadow-md'
                      : 'bg-white/80 border-[#0B315B]/10 hover:border-[#0B315B]/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#0B315B]">
                      {faq.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? 'bg-[#0B315B] text-[#D6A63D] rotate-180' : 'bg-[#F3F6FB] text-[#0B315B]'
                      }`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-xs sm:text-sm text-[#344054] leading-relaxed border-t border-slate-100 pt-3.5">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

        </div>
      </div>
    </section>
  )
}

export default CommonQuestionsSection
