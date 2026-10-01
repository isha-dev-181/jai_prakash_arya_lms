import React from 'react'
import { Link } from 'react-router-dom'

const AboutTrainerSection = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Clean Executive Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 md:p-12 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">
            
            {/* Trainer Image */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="w-52 h-52 sm:w-60 sm:h-60 md:w-64 md:h-64 rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-900">
                <img 
                  src="/Arpit.png" 
                  alt="CA Arpit Suresh Kabra" 
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            {/* Trainer Details */}
            <div className="lg:col-span-8 space-y-4">
              <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                About Your Trainer
              </h2>

              <p className="font-inter text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                CA Arpit Suresh Kabra is a Qualified Chartered Accountant and former banking professional. His prior engagements include IDBI Capital, Edelweiss, ICICI Bank and EPL Ltd, across which he has executed loan transactions exceeding Rs. 15,000 crore, overseen CFO functions for organisations with aggregate revenue above Rs. 3,000 crore, and managed investments in excess of Rs. 300 crore, spanning PSU banks, private banks, foreign banks and NBFCs. This training programme is built directly from that professional experience.
              </p>

              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 font-inter text-sm font-bold text-accent hover:text-blue-800 hover:underline transition-all"
                >
                  <span>Complete profile available on the About Us page.</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  )
}

export default AboutTrainerSection
