import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourseDetail } from '../redux/slices/courseSlice'

const DEFAULT_COURSE = {
  title: 'Corporate Loan and Credit Analysis Mastery Course',
  slug: 'corporate-loan-and-credit-analysis-mastery-course',
  subtitle: 'Live, Practitioner-Led Corporate Loan Structuring & Credit Analysis Training',
  shortDescription: 'This programme is designed for professionals seeking to enter or advance within Banking, Credit Analysis, Corporate Finance and Loan Advisory roles. It provides structured, practitioner-led instruction in how corporate loans are evaluated, structured and sanctioned by banks, together with the credit assessment techniques applied at the point of sanction.',
  description: 'A comprehensive live, instructor-led programme covering the assessment and structuring of Cash Credit, Overdraft, Letter of Credit, Bank Guarantee, Term Loans, Project Finance, and Loan Against Property / Lease Rental Discounting, together with CMA preparation, ratio analysis, and documented case studies. The programme is intended to ensure participants become capable of independently assessing a corporate loan proposal and presenting their assessment with confidence in a professional setting.',
  price: 2999,
  salePrice: 99,
  currency: 'INR',
  duration: '5 Live Sessions (12.5+ Hours)',
  batchCommencement: '8th August 2026',
  schedule: 'Saturday and Sunday, 10:00 AM to 12:30 PM IST',
  learningOutcomes: [
    'Independently assess, structure and evaluate the eligibility of the principal corporate loan products',
    'Prepare and interpret a Credit Monitoring Arrangement (CMA) report',
    'Correctly apply the relationship between Maximum Permissible Bank Finance (MPBF) and Drawing Power (DP) in working capital assessment',
    'Determine the appropriate loan product for a given business circumstance, informed by documented approved and declined case studies',
    'Draft a short note, teaser , Credit appraisal memo (CAM) & conduct borrower interview with confidence',
    'Approach corporate banking, credit underwriting and loan advisory interviews with practical, domain-specific preparation'
  ],
  modules: [
    {
      _id: 'm1',
      title: 'Comprehensive Assessment of Key Corporate Loan Products',
      description: 'Mastering assessment mechanics, Drawing Power (DP) calculations, eligibility criteria, documentation, and risk parameters across the 10 principal corporate lending products.',
      lessons: [
        { _id: 'l1', title: 'Cash Credit (CC) Facility: Assessment, DP calculation, eligibility, Stock statement analysis' },
        { _id: 'l2', title: 'Overdraft (OD) Facility: Difference between CC and OD, assessment, security, DP calculation' },
        { _id: 'l3', title: 'Difference Between CC and OD: Assessment, security, margin, end-use' },
        { _id: 'l4', title: 'Stock and Book Debt Statements: Monthly submission analysis, drawing power calculation, identifying discrepancies, red flags' },
        { _id: 'l5', title: 'Letter of Credit (LC): Mechanism, LC limit assessment, Inland vs Foreign LC, documentation' },
        { _id: 'l6', title: 'Bank Guarantee (BG): Financial vs Performance BG, limit assessment, margin requirement, invoke conditions' },
        { _id: 'l7', title: 'Normal Capex Term Loans: Assessment, DSCR calculation, security, repayment schedule' },
        { _id: 'l8', title: 'Project Term Loans: Evaluation, project cost estimation, means of finance, debt-equity ratio, sensitivity analysis' },
        { _id: 'l9', title: 'Loan Against Property (LAP): Assessment, property valuation, LTV ratio, eligibility, documentation' },
        { _id: 'l10', title: 'Lease Rental Discounting (LRD): Mechanism, escrow mechanism, discounting factor, risk factors' }
      ]
    },
    {
      _id: 'm2',
      title: 'Credit Monitoring Arrangement (CMA) Preparation',
      description: 'Step-by-step preparation, turnover method (Nayak Committee), MPBF method (Tandon Committee), working capital cycle analysis.',
      lessons: [
        { _id: 'l11', title: 'CMA Data Architecture & Preparation Workflow' },
        { _id: 'l12', title: 'Nayak Committee Turnover Method vs Tandon Committee MPBF Method' },
        { _id: 'l13', title: 'Working Capital Cycle & Operating Cycle Analysis' }
      ]
    },
    {
      _id: 'm3',
      title: 'Financial Statement and Ratio Analysis for Lending',
      description: 'Balance Sheet & P&L analysis, critical ratios (Current Ratio, TOL/TNW, DSCR, ISCR, Debt-Equity), industry benchmarking.',
      lessons: [
        { _id: 'l14', title: 'Core Lending Ratios: Current Ratio, TOL/TNW, DSCR, ISCR & Debt-Equity' },
        { _id: 'l15', title: 'Balance Sheet & P&L Scrutiny for Corporate Underwriters' }
      ]
    },
    {
      _id: 'm4',
      title: 'CMA vs. Actual Financials',
      description: 'Reconciling differences, identifying inflation of projections, stress testing.',
      lessons: [
        { _id: 'l16', title: 'Reconciliation of Projected CMA with Audited Financials' },
        { _id: 'l17', title: 'Detecting Projections Inflation & Stress Testing Techniques' }
      ]
    },
    {
      _id: 'm5',
      title: 'MPBF vs. Drawing Power',
      description: 'Critical distinction, application in credit sanctioning, real-world examples.',
      lessons: [
        { _id: 'l18', title: 'MPBF vs DP: Practical Distinction & Application in Credit Sanctioning' }
      ]
    },
    {
      _id: 'm6',
      title: 'Real Case Studies',
      description: 'Documented analysis of approved and declined/rejected loan proposals across various sectors.',
      lessons: [
        { _id: 'l19', title: 'Documented Analysis of Approved Corporate Loan Proposals' },
        { _id: 'l20', title: 'Deep-Dive into Declined & Rejected Proposals: Why Sanctions Fail' }
      ]
    },
    {
      _id: 'm7',
      title: 'Financial Teasers & Credit Appraisal Memo (CAM)',
      description: 'Structure, key components, drafting a professional teaser & CAM.',
      lessons: [
        { _id: 'l21', title: 'Drafting Institutional Financial Teasers & Executive Summaries' },
        { _id: 'l22', title: 'Credit Appraisal Memo (CAM) Structure, Covenant Drafting & Submission' }
      ]
    },
    {
      _id: 'm8',
      title: 'Credit Rating Process',
      description: 'Internal rating models, external credit rating, impact on loan pricing and sanctioning.',
      lessons: [
        { _id: 'l23', title: 'Internal Bank Scoring Models vs External Credit Ratings' },
        { _id: 'l24', title: 'Credit Rating Migration & Pricing Grid Impact' }
      ]
    },
    {
      _id: 'm9',
      title: 'Post-Sanction Process',
      description: 'Documentation, security creation, charge creation (ROC), disbursement conditions, covenant monitoring.',
      lessons: [
        { _id: 'l25', title: 'Security Creation, Hypothecation & ROC Charge Creation (CHG-1)' },
        { _id: 'l26', title: 'Disbursement Conditions Precedent (CP) & Ongoing Covenant Monitoring' }
      ]
    },
    {
      _id: 'm10',
      title: 'Red Flags and Early Warning Signals',
      description: 'Detecting fraud, fund diversion, wilful default indicators, forensic audit triggers.',
      lessons: [
        { _id: 'l27', title: 'Early Warning Signals (EWS) & Forensic Indicators of Fund Diversion' },
        { _id: 'l28', title: 'Wilful Default Checks & Red Flag Resolution' }
      ]
    },
    {
      _id: 'm11',
      title: 'Loan Structuring',
      description: 'Optimal mix of fund-based and non-fund-based limits, multi-banking vs consortium lending, term loan vs working capital balance.',
      lessons: [
        { _id: 'l29', title: 'Optimal Limit Structuring: Fund-Based vs Non-Fund-Based Mix' },
        { _id: 'l30', title: 'Consortium Lending, Multiple Banking Arrangements & Security Sharing' }
      ]
    }
  ],
  inclusions: [
    'Live, instructor-led training (5 live sessions)',
    '6 months access to session recordings',
    'Downloadable assessment templates and models (CMA format, MPBF calculator, DSCR model)',
    'Documented Case Study Pack (Approved & Declined proposals)',
    'Credit Appraisal Memo (CAM) template & Financial Teaser template',
    'Ratio Analysis Cheatsheet & Red Flags Checklist',
    'Exclusive WhatsApp Community for peer discussion and doubt clearing',
    'Certificate of Completion from Divyam Fincap Services',
    'Career guidance and interview preparation session',
    'Direct interaction with CA Arpit Suresh Kabra during Q&A sessions'
  ],
  targetAudience: [
    'Retail Loan Professionals (Home Loan, Personal Loan, Auto Loan officers seeking to transition into Corporate Lending)',
    'Back-Office, Operations & Documentation Executives in Banks and NBFCs looking to enter front-line Credit/Risk roles',
    'Chartered Accountants, CMAs, CFA candidates, and MBA Finance graduates aiming for Corporate Banking & Credit Analyst careers',
    'Treasury, Finance & Accounts Managers in corporate entities dealing with bank finance',
    'Independent Financial Advisors, DSAs, and Loan Consultants looking to structure corporate loan deals',
    'Anyone seeking a structured, practical entry into Corporate Loan Syndication and Credit Underwriting'
  ],
  mentorName: 'CA Arpit Suresh Kabra',
  mentorTitle: 'Qualified Chartered Accountant & Former Corporate Banker',
  mentorDescription: 'CA Arpit Suresh Kabra is a Qualified Chartered Accountant and former banking professional. His prior engagements include IDBI Capital, Edelweiss, ICICI Bank and EPL Ltd, across which he has executed loan transactions exceeding Rs. 15,000 crore, overseen CFO functions for organisations with aggregate revenue above Rs. 3,000 crore, and managed investments in excess of Rs. 300 crore, spanning PSU banks, private banks, foreign banks and NBFCs. This training programme is built directly from that professional experience.',
  faq: [
    {
      question: 'Will I get access to class recordings if I miss a live session?',
      answer: 'Yes. All registered participants receive access to high-definition recordings of every live session for 6 months, accessible anytime from your student dashboard.'
    },
    {
      question: 'What are the prerequisites for joining this programme?',
      answer: 'A foundational understanding of basic accounting or financial statements is helpful, but no prior experience in corporate credit underwriting is required. The programme builds from foundational concepts to advanced institutional assessment.'
    },
    {
      question: 'What is the batch schedule and timing?',
      answer: 'Sessions are held on Saturdays and Sundays from 10:00 AM to 12:30 PM IST over 5 live interactive sessions starting 8th August 2026.'
    },
    {
      question: 'How do I pay and confirm my enrolment?',
      answer: 'You can pay directly via UPI to 9820682991@kotak (Divyam Fincap Services) or through the secure checkout on our platform. Once paid, share the confirmation screenshot to arpit.kabra@divyamfin.com or WhatsApp +91 98206 82991.'
    },
    {
      question: 'Will I receive a certificate upon completion?',
      answer: 'Yes, upon completing the course requirements and attending the sessions, you will receive a verifiable Certificate of Completion in Corporate Loan and Credit Analysis from Divyam Fincap Services.'
    },
    {
      question: 'Can I attend the first session as a trial?',
      answer: 'Yes, you can register for the first introductory live session for a nominal fee of Rs. 99 only. If you decide to continue for the full mastery programme, you can upgrade seamlessly.'
    }
  ]
}

const CourseDetail = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { currentCourse } = useSelector((state) => state.courses)

  const [expandedModules, setExpandedModules] = useState(new Set([0]))
  const [openFaq, setOpenFaq] = useState(0)
  const [copiedUpi, setCopiedUpi] = useState(false)
  const [heroDropdown, setHeroDropdown] = useState(0) // Default first overview open
  const [cardTab, setCardTab] = useState('inclusions') // 'inclusions' or 'products'

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchCourseDetail(id || 'corporate-loan-and-credit-analysis-mastery-course'))
  }, [id, dispatch])

  // Merge dynamic backend data with baseline defaults
  const course = currentCourse || DEFAULT_COURSE

  const title = course.title || DEFAULT_COURSE.title
  const shortDescription = course.shortDescription || DEFAULT_COURSE.shortDescription
  const description = course.description || DEFAULT_COURSE.description
  const learningOutcomes = course.learningOutcomes?.length > 0 ? course.learningOutcomes : DEFAULT_COURSE.learningOutcomes
  const modules = course.modules?.length > 0 ? course.modules : DEFAULT_COURSE.modules
  const targetAudience = course.targetAudience?.length > 0 ? course.targetAudience : DEFAULT_COURSE.targetAudience
  const faqs = (course.faqs || course.faq)?.length > 0 ? (course.faqs || course.faq) : DEFAULT_COURSE.faq
  const inclusions = (course.inclusions?.length > 0 ? course.inclusions : (course.highlights?.length > 0 ? course.highlights : DEFAULT_COURSE.inclusions))
  const mentorName = course.mentorName || DEFAULT_COURSE.mentorName
  const mentorDescription = course.mentorDescription || DEFAULT_COURSE.mentorDescription
  const batchCommencement = course.batchCommencement || (course.startDate ? new Date(course.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '8th August 2026')
  const schedule = course.schedule || 'Saturday and Sunday, 10:00 AM to 12:30 PM IST'
  const duration = course.duration ? (typeof course.duration === 'number' ? `${Math.round(course.duration / 60)} Hours` : course.duration) : '5 Live Sessions (12.5+ Hours)'
  const priceDisplay = course.price !== undefined && course.price !== null ? (typeof course.price === 'number' ? `Rs. ${course.price.toLocaleString('en-IN')}` : `Rs. ${course.price}`) : 'Rs. 2,999'
  const salePriceDisplay = course.salePrice !== undefined && course.salePrice !== null ? (typeof course.salePrice === 'number' ? `Rs. ${course.salePrice.toLocaleString('en-IN')}` : `Rs. ${course.salePrice}`) : 'Rs. 99'

  const heroDropdowns = [
    {
      id: 'synopsis',
      title: 'Programme Scope & Core Mechanics',
      content: description
    },
    {
      id: 'schedule',
      title: 'Batch Schedule & Live Class Details',
      content: `Commencing ${batchCommencement}. Live interactive sessions held every ${schedule} (${duration}) with recording access.`
    },
    {
      id: 'tools',
      title: 'Included Institutional Assessment Toolkit',
      content: 'Participants receive comprehensive downloadable CMA models, MPBF calculators, DSCR models, CAM templates, Financial Teaser templates, and approved vs. declined case study packs for professional use.'
    }
  ]

  const keyProducts = (course.topic && course.topic.length > 0) ? course.topic : ((course.tags && course.tags.length > 0) ? course.tags : [
    'Cash Credit (CC)',
    'Overdraft (OD)',
    'Stock & Book Debts',
    'Letter of Credit (LC)',
    'Bank Guarantee (BG)',
    'Capex Term Loans',
    'Project Finance',
    'Loan Against Property (LAP)',
    'Lease Rental Discounting (LRD)',
    'CMA & MPBF Calculations'
  ])

  const toggleModule = (index) => {
    const newExpanded = new Set(expandedModules)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedModules(newExpanded)
  }

  const expandAllModules = () => {
    setExpandedModules(new Set(modules.map((_, i) => i)))
  }

  const collapseAllModules = () => {
    setExpandedModules(new Set())
  }

  const handleCopyUpi = () => {
    navigator.clipboard.writeText('9820682991@kotak')
    setCopiedUpi(true)
    setTimeout(() => setCopiedUpi(false), 2500)
  }

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-28 pb-24 selection:bg-accent selection:text-white font-inter">
      
      {/* 1. HERO / OVERVIEW WITH INTERACTIVE ACCORDIONS */}
      <section className="bg-white border-b border-slate-200/80 pt-10 pb-16 sm:pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
          
          {/* Breadcrumb & Pill */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-accent border border-blue-100">
              <span className="w-2 h-2 rounded-full bg-accent" />
              Corporate Loans & Credit Analysis
            </span>
            <span className="text-xs font-semibold text-slate-300">•</span>
            <span className="text-xs font-medium text-slate-600">5 Live Interactive Sessions</span>
            <span className="text-xs font-semibold text-slate-300">•</span>
            <span className="text-xs font-medium text-slate-600">6 Months Recording Access</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            
            {/* Left Column: Heading, Subtitle & Interactive Dropdowns */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.18]">
                {title}
              </h1>
              
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal">
                {shortDescription}
              </p>

              {/* 4 Quick Metadata Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Batch Starts</span>
                  <span className="text-xs font-bold text-slate-900">{batchCommencement}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Schedule</span>
                  <span className="text-xs font-bold text-slate-900">{schedule}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Duration</span>
                  <span className="text-xs font-bold text-slate-900">{duration}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Access</span>
                  <span className="text-xs font-bold text-slate-900">6 Months Access</span>
                </div>
              </div>

              {/* Interactive Hero Dropdowns for Complete Details */}
              <div className="space-y-2.5 pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Programme Details & Structure</span>
                  <span className="text-accent font-semibold lowercase text-[10px]">Click tabs to expand</span>
                </div>

                {heroDropdowns.map((dropdown, idx) => {
                  const isOpen = heroDropdown === idx
                  return (
                    <div 
                      key={dropdown.id}
                      className="bg-slate-50 border border-slate-200/90 rounded-2xl overflow-hidden transition-all shadow-2xs"
                    >
                      <button
                        onClick={() => setHeroDropdown(isOpen ? -1 : idx)}
                        className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-slate-100/60 transition-colors cursor-pointer"
                      >
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {dropdown.title}
                        </span>
                        <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-slate-500 border border-slate-200 shrink-0">
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-accent' : ''}`}
                          >
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-200/60 bg-white">
                          {dropdown.content}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => scrollToSection('enrolment-section')}
                  className="px-6 py-3.5 bg-accent hover:bg-blue-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 cursor-pointer"
                >
                  Enrol Full Course — {priceDisplay}
                </button>
                <button
                  onClick={() => scrollToSection('enrolment-section')}
                  className="px-6 py-3.5 bg-white border border-slate-300 hover:border-accent text-slate-800 hover:text-accent rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-all duration-200 cursor-pointer"
                >
                  Trial First Session — {salePriceDisplay}
                </button>
                <button
                  onClick={() => scrollToSection('curriculum-section')}
                  className="px-3 py-3.5 text-slate-600 hover:text-accent text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  View Full Syllabus ↓
                </button>
              </div>

            </div>

            {/* Right Column: Interactive Tabbed Sticky Card */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200/90 rounded-3xl p-6 sm:p-7 space-y-5 shadow-sm sticky top-32">
              <div className="border-b border-slate-200/80 pb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Enrolment & Fees
                </span>
                <div className="flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-slate-900">{priceDisplay}</span>
                    <span className="text-xs font-semibold text-slate-500">Full Access</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    Trial: {salePriceDisplay}
                  </span>
                </div>
              </div>

              {/* Tab Switcher inside Card */}
              <div className="flex rounded-xl bg-slate-200/70 p-1">
                <button
                  onClick={() => setCardTab('inclusions')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    cardTab === 'inclusions' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Inclusions ({inclusions.length})
                </button>
                <button
                  onClick={() => setCardTab('products')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    cardTab === 'products' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Topics ({keyProducts.length})
                </button>
              </div>

              {/* Tab 1: Inclusions List */}
              {cardTab === 'inclusions' && (
                <div className="space-y-2.5 text-xs text-slate-700 font-medium max-h-[220px] overflow-y-auto pr-1">
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold">✓</span>
                    <span>5 Live instructor-led sessions (12.5+ Hours)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold">✓</span>
                    <span>6 Months HD recording access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold">✓</span>
                    <span>CMA format & MPBF calculation models</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold">✓</span>
                    <span>Approved & declined case study pack</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold">✓</span>
                    <span>Credit Appraisal Memo (CAM) template</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold">✓</span>
                    <span>Financial Teaser & Ratio cheatsheets</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold">✓</span>
                    <span>WhatsApp discussion community</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-accent font-bold">✓</span>
                    <span>Certificate of Completion</span>
                  </div>
                </div>
              )}

              {/* Tab 2: Key Products List */}
              {cardTab === 'products' && (
                <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-700 font-semibold max-h-[220px] overflow-y-auto pr-1">
                  {keyProducts.map((prod, i) => (
                    <div key={i} className="bg-white border border-slate-200/80 rounded-lg p-2 text-center text-[11px] font-bold text-slate-800 shadow-2xs">
                      {prod}
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-1">
                <button
                  onClick={() => scrollToSection('enrolment-section')}
                  className="w-full py-3.5 bg-accent hover:bg-blue-800 text-white rounded-xl text-xs sm:text-sm font-bold text-center transition-colors cursor-pointer shadow-xs"
                >
                  Direct UPI Payment & Steps
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 2. LEARNING OUTCOMES */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-8">
          
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Learning Outcomes
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              On completion of this programme, participants should be able to:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {learningOutcomes.map((outcome, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 sm:p-6 flex items-start gap-4 shadow-xs hover:border-accent/40 transition-colors"
              >
                <div className="w-7 h-7 rounded-xl bg-accent text-white flex items-center justify-center text-xs font-black shrink-0 mt-0.5 shadow-xs">
                  {idx + 1}
                </div>
                <p className="text-sm font-semibold text-slate-800 leading-snug">
                  {outcome}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 3. DETAILED CURRICULUM */}
      <section id="curriculum-section" className="py-14 sm:py-20 bg-slate-50 border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                Detailed Curriculum
              </h2>
              <p className="text-sm sm:text-base text-slate-600 font-normal">
                The programme curriculum covers the following subjects across 5 live sessions:
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={expandAllModules}
                className="px-3.5 py-1.5 bg-white border border-slate-300 hover:border-accent text-slate-700 hover:text-accent rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Expand All
              </button>
              <button
                onClick={collapseAllModules}
                className="px-3.5 py-1.5 bg-white border border-slate-300 hover:border-accent text-slate-700 hover:text-accent rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {modules.map((mod, idx) => {
              const isExpanded = expandedModules.has(idx)
              const letterIndex = String.fromCharCode(97 + idx) // a, b, c...
              const lessonItems = mod.lessons || []

              return (
                <div
                  key={mod._id || idx}
                  className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs transition-all"
                >
                  {/* Module Header */}
                  <button
                    onClick={() => toggleModule(idx)}
                    className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start sm:items-center gap-3.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-accent border border-blue-100 flex items-center justify-center text-xs font-black uppercase shrink-0">
                        {letterIndex}
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                          {mod.title}
                        </h3>
                        {mod.description && !isExpanded && (
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {mod.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {lessonItems.length > 0 && (
                        <span className="hidden sm:inline-block text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                          {lessonItems.length} {lessonItems.length === 1 ? 'Topic' : 'Topics'}
                        </span>
                      )}
                      <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 transition-transform">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                        >
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </div>
                    </div>
                  </button>

                  {/* Module Body / Topics */}
                  {isExpanded && (
                    <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-4">
                      {mod.description && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {mod.description}
                        </p>
                      )}

                      {lessonItems.length > 0 ? (
                        <div className="space-y-2 pt-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                            Key Curriculum Topics & Practice Breakdown:
                          </span>
                          <div className="grid grid-cols-1 gap-2">
                            {lessonItems.map((lesson, lIdx) => (
                              <div
                                key={lesson._id || lIdx}
                                className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex items-start gap-3"
                              >
                                <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                                <span className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed">
                                  {lesson.title || lesson.name}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

        </div>
      </section>

      {/* 4. PROGRAMME INCLUSIONS */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-8">
          
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Programme Inclusions
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Every participant receives the complete toolkit and institutional assets:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {inclusions.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-xs"
              >
                <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-accent font-black text-xs shrink-0 mt-0.5">
                  ✓
                </div>
                <span className="text-sm font-semibold text-slate-800 leading-snug">
                  {item}
                </span>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. INTENDED PARTICIPANTS */}
      <section className="py-14 sm:py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-8">
          
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Intended Participants
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              This programme has been designed for the following categories of professionals:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {targetAudience.map((audience, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-2.5 shadow-xs flex flex-col justify-between"
              >
                <div className="w-2 h-2 rounded-full bg-accent" />
                <p className="text-sm font-semibold text-slate-800 leading-snug">
                  {audience}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 6. PROGRAMME DETAILS */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-8">
          
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Programme Details
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Schedule, timing, and fee structure for the upcoming mastery batch:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Batch Commencement
              </span>
              <p className="text-base font-bold text-slate-900">
                {batchCommencement}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Schedule & Timing
              </span>
              <p className="text-sm font-bold text-slate-900 leading-snug">
                {schedule}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Duration & Access
              </span>
              <p className="text-sm font-bold text-slate-900 leading-snug">
                {duration} + 6 Months Access
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Programme Fee
              </span>
              <p className="text-sm font-bold text-slate-900 leading-snug">
                {priceDisplay} (Full) <br />
                <span className="text-xs font-semibold text-accent">Trial Session: {salePriceDisplay} only</span>
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 7. ABOUT YOUR TRAINER */}
      <section className="py-14 sm:py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
          
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 md:p-12 space-y-6 shadow-xs">
            
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-accent block">
                Instructor Profile
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                About Your Trainer
              </h2>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800">
                {mentorName}
              </h3>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
              {mentorDescription}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
                <span className="text-xl sm:text-2xl font-black text-slate-900 block">
                  Rs. 15,000+ Cr
                </span>
                <span className="text-xs text-slate-600 font-medium">
                  Loan Transactions Executed
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
                <span className="text-xl sm:text-2xl font-black text-slate-900 block">
                  Rs. 3,000+ Cr
                </span>
                <span className="text-xs text-slate-600 font-medium">
                  CFO Functions & Revenue Overseen
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
                <span className="text-xl sm:text-2xl font-black text-slate-900 block">
                  Rs. 300+ Cr
                </span>
                <span className="text-xs text-slate-600 font-medium">
                  Treasury & Investments Managed
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-blue-800 hover:underline transition-all"
              >
                <span>Complete profile available on the About Us page.</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-8">
          
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Direct answers regarding programme access, prerequisites, scheduling, and certification:
            </p>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={idx}
                  className="bg-slate-50 border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs transition-all"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-slate-100/60 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {faq.question}
                    </span>
                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-slate-600 shrink-0 border border-slate-200">
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-slate-200/60">
                      <p className="text-sm text-slate-700 leading-relaxed font-normal">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

        </div>
      </section>

      {/* 9. ENROLMENT & PAYMENT */}
      <section id="enrolment-section" className="py-14 sm:py-20 bg-slate-50 scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-8">
          
          <div className="space-y-2 text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              Enrolment
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-normal">
              Choose your enrolment option and complete payment via Direct UPI or contact us for assistance.
            </p>
          </div>

          {/* Pricing Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            
            {/* Full Course Option */}
            <div className="bg-white border-2 border-accent rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm relative flex flex-col justify-between">
              <div className="absolute top-4 right-4 bg-accent text-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                Full Mastery
              </div>

              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Complete Programme
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-slate-900">{priceDisplay}</span>
                  <span className="text-xs text-slate-500 font-semibold">One-time payment</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Full live interactive sessions, recording access, complete templates pack, CMA models, and Certificate of Completion.
                </p>
              </div>

              <div className="space-y-2.5 text-xs text-slate-700 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>{duration} instructor-led training</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Full recording & session access</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Approved & declined case study pack</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>CMA model, MPBF calculator & CAM templates</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Certificate of Completion</span>
                </div>
              </div>
            </div>

            {/* Trial Option */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Trial Access
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-slate-900">{salePriceDisplay}</span>
                  <span className="text-xs text-slate-500 font-semibold">First Session Only</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Attend the first live session on {batchCommencement}. Evaluate the curriculum and practitioner delivery before enrolling in the full mastery programme.
                </p>
              </div>

              <div className="space-y-2.5 text-xs text-slate-700 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>First live session attendance (2.5 hours)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Introductory working capital & loan structuring concepts</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Live Q&A with CA Arpit Suresh Kabra</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>Seamless upgrade to full programme anytime</span>
                </div>
              </div>
            </div>

          </div>

          {/* Direct UPI Payment Box */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 md:p-10 max-w-4xl mx-auto space-y-6 shadow-xs">
            <div className="space-y-1 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-accent block">
                Direct UPI Transfer Details
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                Pay Directly via UPI
              </h3>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-500 block uppercase tracking-wider mb-0.5">
                  UPI ID (Kotak Mahindra Bank)
                </span>
                <span className="text-lg sm:text-xl font-black text-slate-900 tracking-wide font-mono">
                  9820682991@kotak
                </span>
                <span className="text-xs text-slate-600 block mt-0.5">
                  Payable to: <strong>Divyam Fincap Services</strong>
                </span>
              </div>

              <button
                onClick={handleCopyUpi}
                className="px-5 py-2.5 bg-accent hover:bg-blue-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
              >
                {copiedUpi ? '✓ UPI ID Copied!' : 'Copy UPI ID'}
              </button>
            </div>

            <div className="space-y-3 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                Enrolment Steps:
              </span>
              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
                  <span>Transfer either <strong>{priceDisplay}</strong> (Full Course) or <strong>{salePriceDisplay}</strong> (Trial Session) to UPI ID <strong>9820682991@kotak</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
                  <span>Share the payment screenshot with your <strong>Full Name, Mobile Number, and Email Address</strong> to <a href="mailto:arpit.kabra@divyamfin.com" className="text-accent underline font-semibold">arpit.kabra@divyamfin.com</a> or WhatsApp <a href="https://wa.me/919820682991" target="_blank" rel="noreferrer" className="text-accent underline font-semibold">+91 98206 82991</a>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
                  <span>Receive your batch confirmation, portal login credentials, and calendar invites within 24 hours.</span>
                </li>
              </ol>
            </div>

            <div className="border-t border-slate-100 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-500 text-center sm:text-left">
                Need guidance before enrolling? We are glad to assist.
              </span>
              <Link
                to="/contact"
                className="text-xs font-bold text-accent hover:text-blue-800 hover:underline transition-all shrink-0"
              >
                Go to Contact Us Page →
              </Link>
            </div>

          </div>

        </div>
      </section>

    </div>
  )
}

export default CourseDetail
