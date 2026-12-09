import React from 'react'

const ProfessionalCredentials = () => {
  const stats = [
    {
      metric: 'PhD',
      title: 'Doctorate in Political Science (2020)'
    },
    {
      metric: '25+ Years',
      title: 'Academic, Youth & Leadership Experience'
    },
    {
      metric: '1993–Present',
      title: 'Education, Institutional & Community Leadership'
    }
  ]

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white relative overflow-hidden border-t border-[#0B315B]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 sm:mb-12 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-[#F3F6FB] text-[#0B315B] border border-[#0B315B]/15">
            Verified Credentials
          </span>
          <h2 className="font-inter text-2xl sm:text-3xl md:text-4xl font-black text-[#0B315B] tracking-tight leading-tight">
            Professional Credentials at a Glance
          </h2>

          <p className="font-inter text-sm sm:text-base text-[#344054] leading-relaxed font-normal">
            Grounded in over two decades of higher education, institutional administration, and national youth development leadership across Uttarakhand and India.
          </p>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-8 sm:mb-10">
          {stats.map((stat, idx) => (
            <div 
              key={idx}
              className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-6 sm:p-8 text-center space-y-2 shadow-xs hover:border-[#D6A63D]/60 transition-colors"
            >
              <div className="font-inter text-3xl sm:text-4xl font-black text-[#0B315B] tracking-tight">
                {stat.metric}
              </div>
              <h3 className="font-inter text-sm sm:text-base font-bold text-[#344054] leading-snug">
                {stat.title}
              </h3>
            </div>
          ))}
        </div>

        {/* Prior Experience Block */}
        <div className="bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-5 sm:p-7 space-y-2">
          <p className="font-inter text-sm sm:text-base text-[#344054] leading-relaxed">
            <strong className="text-[#0B315B] font-bold">Leadership &amp; Academic Journey:</strong> Assistant Professor in Political Science (Jan 2025 – Present), Lecturer &amp; Officiating Principal (Nov 2015 – Dec 2024), District Youth Coordinator at Nehru Yuva Kendra (Aug 2011 – Oct 2015), Lecturer in Political Science (Aug 2006 – Jul 2011), and community &amp; youth development roles (1993–2004).
          </p>
        </div>

      </div>
    </section>
  )
}

export default ProfessionalCredentials
