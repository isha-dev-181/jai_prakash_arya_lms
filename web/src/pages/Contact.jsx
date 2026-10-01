import React, { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { gsap } from 'gsap'
import { submitLapaasTicket, resetSupportState } from '../redux/slices/supportSlice'
import DivyamLogo from '../components/DivyamLogo'

const Contact = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const { submitting, error, success } = useSelector((state) => state.support)

  const containerRef = useRef(null)

  const [formData, setFormData] = useState({
    fullName: user?.name || user?.fullName || '',
    email: user?.email || '',
    code: '+91',
    phoneNumber: '',
    currentProfile: 'Retail Banker',
    message: ''
  })

  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false)

  const profileOptions = [
    'Retail Banker',
    'Back-Office Professional',
    'Fresher MBA/CA',
    'Treasury Professional',
    'Independent Loan Advisor',
    'Other'
  ]

  useEffect(() => {
    dispatch(resetSupportState())
    window.scrollTo(0, 0)

    const ctx = gsap.context(() => {
      gsap.fromTo('.contact-reveal',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out'
        }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [dispatch])

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: prev.fullName || user.name || user.fullName || '',
        email: prev.email || user.email || ''
      }))
    }
  }, [user])

  useEffect(() => {
    if (success) {
      setShowSuccessOverlay(true)
      setFormData({
        fullName: user?.name || user?.fullName || '',
        email: user?.email || '',
        code: '+91',
        phoneNumber: '',
        currentProfile: 'Retail Banker',
        message: ''
      })
      dispatch(resetSupportState())
    }
  }, [success, dispatch, user])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.fullName || !formData.email || !formData.phoneNumber) {
      alert('Please fill full name, email, and phone number.')
      return
    }

    const payload = {
      name: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: `${formData.code.trim()} ${formData.phoneNumber.trim()}`.trim(),
      subject: `Enquiry - ${formData.currentProfile}`,
      message: `Profile: ${formData.currentProfile}\nQuery: ${formData.message.trim()}`,
      source: 'Contact Page Form',
      extra: {
        currentProfile: formData.currentProfile,
        website: window.location.hostname,
        pageUrl: window.location.href
      }
    }

    dispatch(submitLapaasTicket(payload))
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 text-slate-900 pt-24 sm:pt-28 md:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 md:px-12 lg:px-20">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-10">
        
        {/* Contact Header */}
        <div className="contact-reveal bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 shadow-2xs">
            <DivyamLogo size="w-3.5 h-3.5 sm:w-4 sm:h-4" rounded="rounded-xs" />
            <span className="font-inter text-[10px] sm:text-xs font-bold text-accent tracking-wider uppercase">
              Get In Touch
            </span>
          </div>

          <h1 className="font-inter text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Contact Us
          </h1>

          <p className="font-inter text-sm sm:text-base md:text-[17px] text-slate-700 leading-relaxed font-normal max-w-4xl">
            For enquiries regarding the Corporate Loan and Credit Analysis Mastery Course, including suitability for your current professional background, please contact us directly using the details below. We are glad to assist before you commit to enrolment.
          </p>
        </div>

        {/* Main Grid: Form (Left) & Contact Details + Response Process (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Enquiry Form */}
          <div className="lg:col-span-7 contact-reveal bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 md:p-10 shadow-sm space-y-6">
            <h2 className="font-inter text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Enquiry Form
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="font-inter text-xs font-bold text-slate-700 block">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-inter text-sm text-slate-900 focus:border-accent focus:bg-white outline-none transition-all shadow-2xs placeholder:text-slate-400"
                />
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6 space-y-1.5">
                  <label className="font-inter text-xs font-bold text-slate-700 block">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="name@example.com"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-inter text-sm text-slate-900 focus:border-accent focus:bg-white outline-none transition-all shadow-2xs placeholder:text-slate-400"
                  />
                </div>

                <div className="sm:col-span-6 space-y-1.5">
                  <label className="font-inter text-xs font-bold text-slate-700 block">
                    Phone Number *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleInputChange}
                      className="w-16 bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-inter text-sm text-slate-900 text-center font-semibold focus:border-accent focus:bg-white outline-none transition-all shadow-2xs"
                    />
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      placeholder="98206 82991"
                      required
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-inter text-sm text-slate-900 focus:border-accent focus:bg-white outline-none transition-all shadow-2xs placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Current Profile / Occupation */}
              <div className="space-y-1.5">
                <label className="font-inter text-xs font-bold text-slate-700 block">
                  Current Profile / Occupation *
                </label>
                <select
                  name="currentProfile"
                  value={formData.currentProfile}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-inter text-sm text-slate-900 focus:border-accent focus:bg-white outline-none transition-all shadow-2xs cursor-pointer"
                >
                  {profileOptions.map((opt, i) => (
                    <option key={i} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Message / Query */}
              <div className="space-y-1.5">
                <label className="font-inter text-xs font-bold text-slate-700 block">
                  Message / Query
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Share your questions regarding course suitability or batch timings..."
                  rows="4"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-inter text-sm text-slate-900 focus:border-accent focus:bg-white outline-none transition-all shadow-2xs resize-y placeholder:text-slate-400"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-accent hover:bg-[#002657] text-white py-4 rounded-xl font-inter text-xs font-bold uppercase tracking-wider transition-all shadow-accent-soft active:scale-[0.99] cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Enquiry'}
              </button>

              {error && (
                <p className="font-inter text-xs text-red-600 text-center">
                  {error}
                </p>
              )}
            </form>
          </div>

          {/* Right Column: Contact Details, Response Process & Updates */}
          <div className="lg:col-span-5 space-y-6 contact-reveal">
            
            {/* Contact Details Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <h2 className="font-inter text-xl font-black text-slate-900 tracking-tight">
                Contact Details
              </h2>

              <div className="space-y-3.5 text-sm font-inter">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-0.5">
                    Founder and Lead Trainer
                  </span>
                  <p className="font-bold text-slate-900">
                    CA Arpit Suresh Kabra
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-0.5">
                    Phone
                  </span>
                  <a href="tel:+919820682991" className="font-semibold text-accent hover:underline">
                    +91 98206 82991
                  </a>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-0.5">
                    Alternate Mobile
                  </span>
                  <a href="tel:+919137391288" className="font-semibold text-slate-800 hover:text-accent">
                    +91 91373 91288
                  </a>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-0.5">
                    Email
                  </span>
                  <a href="mailto:arpit.kabra@divyamfin.com" className="font-semibold text-accent hover:underline">
                    arpit.kabra@divyamfin.com
                  </a>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-0.5">
                    Website
                  </span>
                  <a href="https://www.divyamfin.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-800 hover:text-accent">
                    www.divyamfin.com
                  </a>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-0.5">
                    Instagram
                  </span>
                  <a href="https://www.instagram.com/ca_arpit_finsights" target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">
                    @ca_arpit_finsights
                  </a>
                </div>
              </div>
            </div>

            {/* Response Process Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-3">
              <h2 className="font-inter text-lg font-black text-slate-900 tracking-tight">
                Response Process
              </h2>
              <p className="font-inter text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                Enquiries submitted through this page or by direct contact are typically addressed within 24 hours. Where the programme is suitable for your professional background, you will be guided through batch scheduling and fee payment. Where specific questions arise regarding your career stage, these can be addressed directly by CA Arpit Suresh Kabra prior to enrolment.
              </p>
            </div>

            {/* Professional Updates Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-3">
              <h2 className="font-inter text-lg font-black text-slate-900 tracking-tight">
                Professional Updates
              </h2>
              <p className="font-inter text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                For ongoing professional insights and updates regarding forthcoming batches, follow us on Instagram at{' '}
                <a 
                  href="https://www.instagram.com/ca_arpit_finsights" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="font-bold text-accent hover:underline"
                >
                  @ca_arpit_finsights
                </a>.
              </p>
            </div>

            {/* Brand Banner */}
            <div className="p-5 rounded-3xl bg-blue-50/70 border border-blue-200/80 text-center space-y-1">
              <p className="font-inter text-sm font-black text-slate-900">
                Divyam Fincap Services
              </p>
              <p className="font-inter text-xs font-bold text-accent uppercase tracking-wider">
                Your Trust Is Our Treasure.
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* Success Modal */}
      {showSuccessOverlay && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs px-4">
          <div className="bg-white border border-slate-200 p-8 md:p-10 max-w-md w-full relative overflow-hidden shadow-2xl rounded-3xl text-center space-y-5">
            <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center border border-green-200 mx-auto">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-green-600 stroke-green-600">
                <path d="M20 6L9 17l-5-5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-inter text-xl font-bold text-slate-900">
                Enquiry Received
              </h3>
              <p className="font-inter text-xs sm:text-sm text-slate-600 leading-relaxed">
                Thank you. We have received your enquiry. CA Arpit Suresh Kabra or our team will get in touch with you within 24 hours.
              </p>
            </div>

            <button
              onClick={() => setShowSuccessOverlay(false)}
              className="w-full bg-accent text-white py-3 rounded-xl font-inter text-xs font-bold uppercase tracking-wider hover:bg-[#002657] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default Contact
