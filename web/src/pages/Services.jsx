import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import DivyamLogo from '../components/DivyamLogo'

const Services = () => {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const trainingPoints = [
    {
      title: 'Personal Live Instruction',
      desc: 'Live, instructor-led sessions conducted personally by CA Arpit Suresh Kabra.'
    },
    {
      title: 'Approved & Declined Case Studies',
      desc: 'Documented case studies of both approved and declined proposals, examined for the specific factors influencing each outcome.'
    },
    {
      title: 'Institutional Templates & Calculators',
      desc: 'Assessment templates and a ratio calculator consistent with institutional credit practice.'
    },
    {
      title: 'Practical Interview Preparation',
      desc: 'Interview preparation and client-discussion materials developed from documented professional experience.'
    }
  ]

  const assessmentExpertise = [
    {
      title: 'Working Capital Facilities',
      desc: 'Cash Credit (CC) and Overdraft (OD), including the distinctions between the two and the interpretation of stock statements.'
    },
    {
      title: 'Trade & Contingent Limits',
      desc: 'Letter of Credit (LC) and Bank Guarantee (BG) — structuring, limit assessment and ongoing monitoring.'
    },
    {
      title: 'Term Lending & Project Finance',
      desc: 'Term Loans (Normal Capex) and Project Finance — assessment of repayment capacity, DSCR and project viability.'
    },
    {
      title: 'Structured Real Estate Debt',
      desc: 'Loan Against Property (LAP) and Lease Rental Discounting (LRD) — structuring collateral-backed and rental-backed facilities.'
    },
    {
      title: 'Security & Charge Creation',
      desc: 'Security structures, including Primary security, Collateral security, Hypothecation, Mortgage, Personal Guarantee, Pledge and Negative Lien.'
    },
    {
      title: 'CMA & Working Capital Models',
      desc: 'Preparation of Credit Monitoring Arrangement (CMA) reports, and the application of Maximum Permissible Bank Finance (MPBF) relative to Drawing Power (DP).'
    }
  ]

  const professionalDev = [
    {
      title: 'Proposal Notes & Executive Teasers',
      desc: 'Drafting proposal summaries, short notes, credit appraisal memorandum (CAM) and executive teasers for discussion with senior bankers or reporting managers.'
    },
    {
      title: 'Senior Banking Interactions',
      desc: 'Techniques for structured discussion with senior bank officials, intended to support timely proposal approval and withstand credit scrutiny.'
    },
    {
      title: 'Credit Manager Interview Scenarios',
      desc: 'Preparation for Credit Manager interview questions, based on documented interview experience across banks and NBFCs.'
    },
    {
      title: 'Borrower Engagement Techniques',
      desc: 'Techniques for conducting professional, structured conversations with corporate clients and borrower management.'
    }
  ]

  const postSupport = [
    {
      title: '6 Months Recording Access',
      desc: 'High-definition recordings allowing any concept, calculation, or case study to be revisited on demand.'
    },
    {
      title: 'Monthly Live Q&A Sessions',
      desc: 'Monthly Corporate Credit Live Q&A sessions, addressing questions arising from subsequent professional practice.'
    },
    {
      title: 'Professional WhatsApp Network',
      desc: 'An exclusive professional WhatsApp community for peer discussions, queries, and loan practitioners.'
    },
    {
      title: 'Downloadable Assessment Toolkits',
      desc: 'Assessment templates for Cash Credit, Letter of Credit and Bank Guarantee, retained for permanent professional use.'
    }
  ]

  const programmeProcess = [
    {
      step: '01',
      title: 'Initial Enquiry',
      desc: 'Initial enquiry submitted via the Contact page or direct contact to confirm availability in the current batch.'
    },
    {
      step: '02',
      title: 'Enrolment Confirmation',
      desc: 'Enrolment confirmed on completion of the programme fee payment (Rs. 2,999 full or Rs. 99 trial).'
    },
    {
      step: '03',
      title: 'Live Session Attendance',
      desc: 'Attendance of five live interactive sessions, held on Saturday and Sunday from 10:00 AM to 12:30 PM IST.'
    },
    {
      step: '04',
      title: 'Toolkit & Case Application',
      desc: 'Application of the assessment templates, CMA calculators and case study packs provided during and after the programme.'
    },
    {
      step: '05',
      title: 'Ongoing Support & Certification',
      desc: 'Continued access to recordings, monthly Q&A sessions, Certificate of Completion and the professional community for six months.'
    }
  ]

  return (
    <div className="w-full bg-slate-50 min-h-screen text-slate-900 pt-28 pb-24 font-inter selection:bg-accent selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-12 sm:space-y-16">
        
        {/* 1. HERO: OUR SERVICES */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-14 shadow-sm space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs">
            <DivyamLogo size="w-4 h-4" rounded="rounded-xs" />
            <span className="text-xs font-bold text-accent tracking-wider uppercase">
              Practitioner-Led Training
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Our Services
          </h1>

          <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal">
            Divyam Fincap Services provides professional, practitioner-led training for individuals seeking to build or advance a career in Corporate Loans and Credit Analysis. Each service is designed with a single objective: to enable participants to move from theoretical understanding to confident, professional application — in proposal assessment, documentation, and direct engagement with clients, borrowers and senior banking officials.
          </p>
        </section>

        {/* 2. CORPORATE LOAN AND CREDIT ANALYSIS TRAINING */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-8">
          <div className="space-y-3">
            <span className="text-xs font-bold text-accent uppercase tracking-wider block">
              Core Offering
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Corporate Loan and Credit Analysis Training
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
              Our principal offering is the Corporate Loan and Credit Analysis Mastery Course, a live, instructor-led programme addressing the complete lifecycle of corporate lending — from product structuring, through assessment, to sanction, and the subsequent client and interview interactions that follow. The curriculum is structured around the actual progression of a credit file within a bank, from initial enquiry to final sanction decision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {trainingPoints.map((item, index) => (
              <div 
                key={index}
                className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-2 shadow-xs hover:border-accent/40 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-accent font-black text-xs">
                  ✓
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. CORPORATE CREDIT ASSESSMENT EXPERTISE */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Corporate Credit Assessment Expertise
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Our core subject-matter expertise covers the practical assessment and structuring of institutional lending, including detailed understanding of:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {assessmentExpertise.map((item, index) => (
              <div 
                key={index}
                className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-2.5 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="w-2 h-2 rounded-full bg-accent" />
                  <h3 className="text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. PROFESSIONAL DEVELOPMENT & INTERVIEW PREPARATION */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Professional Development and Interview Preparation
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              In addition to technical instruction, we prepare professionals for the interactions that most directly influence career progression:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {professionalDev.map((item, index) => (
              <div 
                key={index}
                className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-2 shadow-xs"
              >
                <h3 className="text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. POST-PROGRAMME SUPPORT */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Post-Programme Support
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Instruction continues beyond the conclusion of live sessions, through:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {postSupport.map((item, index) => (
              <div 
                key={index}
                className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-2 shadow-xs"
              >
                <h3 className="text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. PROGRAMME PROCESS */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-8">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Programme Process
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              The process from enquiry to enrolment and completion is set out below:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {programmeProcess.map((item, index) => (
              <div 
                key={index}
                className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 space-y-2 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="text-xs font-black text-accent bg-blue-50 px-2 py-0.5 rounded-md inline-block">
                    {item.step}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-800 leading-relaxed font-medium">
              Further detail on the current programme is available on the{' '}
              <Link to="/courses" className="text-accent font-bold hover:underline">
                Course Details page
              </Link>
              . For queries regarding suitability, please{' '}
              <Link to="/contact" className="text-accent font-bold hover:underline">
                contact us directly
              </Link>
              .
            </p>
            <Link
              to="/courses"
              className="px-5 py-2.5 bg-accent hover:bg-blue-800 text-white text-xs font-bold rounded-xl shrink-0 transition-colors shadow-xs"
            >
              View Mastery Course →
            </Link>
          </div>
        </section>

      </div>
    </div>
  )
}

export default Services
