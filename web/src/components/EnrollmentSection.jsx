import React from 'react'
import { Link } from 'react-router-dom'

const EnrollmentSection = () => {
  return (
    <section className="py-12 sm:py-16 md:py-20 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 md:p-12 space-y-4 shadow-sm">
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            Enrollment
          </h2>

          <p className="font-inter text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
            Enrollment for the current batch is open, with places allocated on a first-come basis to preserve the quality of live interaction within each cohort. Enquiries can be directed to CA Arpit Suresh Kabra using the details on the{' '}
            <Link 
              to="/contact" 
              className="text-accent font-bold hover:underline"
            >
              Contact page
            </Link>
            .
          </p>
        </div>

      </div>
    </section>
  )
}

export default EnrollmentSection
