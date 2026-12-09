import React, { useState, useEffect } from 'react'
import authorizedFetch from '../utils/apiClient'
import JPALogo from './JPALogo'

const BookConsultationModal = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneCode: '+91',
    phone: '',
    service: 'Life Coaching',
    companyName: '',
    portfolioSize: 'Student / Learner',
    preferredDate: '',
    message: ''
  })

  // Open modal event listener
  useEffect(() => {
    const handleOpen = (e) => {
      if (e.detail?.service) {
        setFormData((prev) => ({ ...prev, service: e.detail.service }))
      }
      setIsSuccess(false)
      setErrorMessage('')
      setIsOpen(true)
    }

    window.addEventListener('open-book-consultation', handleOpen)
    return () => window.removeEventListener('open-book-consultation', handleOpen)
  }, [])

  // Lock background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = originalStyle
      }
    }
  }, [isOpen])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!formData.name || !formData.email || !formData.phone) {
      setErrorMessage('Please fill in your name, email, and phone number.')
      return
    }

    setSubmitting(true)

    try {
      const fullPhone = `${formData.phoneCode} ${formData.phone}`.trim()
      const formattedMessage = [
        `Mentoring Focus: ${formData.service}`,
        formData.companyName ? `Institution / Organization: ${formData.companyName}` : '',
        formData.portfolioSize ? `Current Stage: ${formData.portfolioSize}` : '',
        formData.preferredDate ? `Preferred Date/Time: ${formData.preferredDate}` : '',
        formData.message ? `Requirements / Notes: ${formData.message}` : ''
      ]
        .filter(Boolean)
        .join('\n')

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: fullPhone,
        category: 'general',
        message: formattedMessage || `Book Consultation for ${formData.service}`
      }

      const res = await authorizedFetch('/queries', {
        method: 'POST',
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (res.ok && data.success !== false) {
        setIsSuccess(true)
      } else {
        setErrorMessage(data.message || 'Failed to submit consultation booking. Please try again.')
      }
    } catch (err) {
      setErrorMessage(err.message || 'Network error. Please try again or reach us at +91-9412989559.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    setIsOpen(false)
    setTimeout(() => {
      setIsSuccess(false)
      setErrorMessage('')
      setFormData({
        name: '',
        email: '',
        phoneCode: '+91',
        phone: '',
        service: 'Life Coaching',
        companyName: '',
        portfolioSize: 'Student / Learner',
        preferredDate: '',
        message: ''
      })
    }, 300)
  }

  if (!isOpen) return null

  const serviceOptions = [
    'Life Coaching',
    'Student Counselling',
    'Career Guidance',
    'Leadership Mentoring',
    'Youth Motivation',
    'Personality Development',
    'Public Speaking',
    'Community Leadership'
  ]

  const portfolioOptions = [
    'School Student',
    'College / University Student',
    'Job Seeker / Graduate',
    'Working Professional',
    'Educator / Youth Leader',
    'Institution / Group Workshop'
  ]

  return (
    <div
      data-lenis-prevent="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-slate-950/80 backdrop-blur-md transition-all duration-300"
      style={{ overscrollBehavior: 'contain' }}
    >
      {/* Click backdrop to close */}
      <div className="fixed inset-0" onClick={handleClose} />

      {/* Modal Card Container */}
      <div
        data-lenis-prevent="true"
        className="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header (Fixed Top of Modal) */}
        <div className="shrink-0 bg-gradient-to-r from-[#001c40] via-[#0B315B] to-[#071E38] text-white p-5 sm:p-7 relative border-b border-white/10">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center text-sm transition-colors cursor-pointer"
            aria-label="Close"
          >
            ✕
          </button>

          <div className="flex items-center gap-3.5 mb-2">
            <div className="bg-white rounded-2xl p-1.5 shadow-md shrink-0">
              <JPALogo size="w-12 h-12" />
            </div>
            <div>
              <span className="font-inter text-xs font-bold uppercase tracking-widest text-[#D6A63D] block">
                Dr. Jai Prakash Arya
              </span>
              <span className="font-inter text-[10px] text-blue-200 font-medium">
                Life Coach &amp; Leadership Mentor • Learn. Grow. Lead.
              </span>
            </div>
          </div>

          <h3 className="font-inter text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1">
            Book a Mentoring Session
          </h3>
          <p className="font-inter text-xs text-blue-100 mt-0.5 max-w-lg">
            Submit your mentoring enquiry for personal growth, career guidance, or leadership development.
          </p>
        </div>

        {/* Scrollable Form Body */}
        <div
          data-lenis-prevent="true"
          className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-4"
          style={{ overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch' }}
        >
          {isSuccess ? (
            <div className="py-6 flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shadow-xs">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <h4 className="font-inter text-2xl font-bold text-slate-900">
                Mentoring Request Received
              </h4>

              <p className="font-inter text-sm text-slate-600 max-w-md leading-relaxed">
                Thank you, <strong className="text-slate-900">{formData.name}</strong>. Your mentoring request has been received. Dr. Jai Prakash Arya&apos;s team will review your details and get in touch shortly.
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left w-full max-w-md text-xs space-y-1.5 text-slate-700">
                <p><strong>Selected Focus:</strong> {formData.service}</p>
                <p><strong>Contact:</strong> {formData.phoneCode} {formData.phone} | {formData.email}</p>
                <p><strong>Location:</strong> Almora, Uttarakhand, India</p>
              </div>

              <button
                onClick={handleClose}
                className="mt-4 px-8 py-3 bg-slate-900 hover:bg-accent text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Row 1: Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-inter text-xs font-bold text-slate-700">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-all font-inter"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-inter text-xs font-bold text-slate-700">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. rahul@company.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-all font-inter"
                  />
                </div>
              </div>

              {/* Row 2: Phone & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-inter text-xs font-bold text-slate-700">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      name="phoneCode"
                      value={formData.phoneCode}
                      onChange={handleChange}
                      className="w-16 px-2 py-2.5 rounded-xl border border-slate-300 text-center font-bold text-sm text-slate-900 bg-slate-50 outline-none"
                    />
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="98200 00000"
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-all font-inter"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-inter text-xs font-bold text-slate-700">
                    Institution / Organization
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    placeholder="e.g. College, School, or Organization"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-all font-inter"
                  />
                </div>
              </div>

              {/* Row 3: Advisory Service Domain */}
              <div className="space-y-1.5">
                <label className="font-inter text-xs font-bold text-slate-700">
                  Advisory Domain / Service <span className="text-red-500">*</span>
                </label>
                <select
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 bg-white font-inter cursor-pointer"
                >
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Row 4: Deal Size & Preferred Timing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-inter text-xs font-bold text-slate-700">
                    Current Stage / Profile
                  </label>
                  <select
                    name="portfolioSize"
                    value={formData.portfolioSize}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 bg-white font-inter cursor-pointer"
                  >
                    {portfolioOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-inter text-xs font-bold text-slate-700">
                    Preferred Date / Time Slot
                  </label>
                  <input
                    type="text"
                    name="preferredDate"
                    value={formData.preferredDate}
                    onChange={handleChange}
                    placeholder="e.g. Tomorrow Afternoon, 3 PM"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-accent focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-all font-inter"
                  />
                </div>
              </div>

              {/* Row 5: Message / Goals */}
              <div className="space-y-1.5">
                <label className="font-inter text-xs font-bold text-[#0B315B]">
                  Your Goals / Questions for Dr. Arya
                </label>
                <textarea
                  name="message"
                  rows="3"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Share your academic, career, or personal mentoring goals..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-[#14559A] focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition-all font-inter resize-none"
                />
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-700 font-bold text-xs tracking-wide hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white font-bold text-xs tracking-wide transition-all shadow-md disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Confirm Mentoring Request →</span>
                  )}
                </button>
              </div>

            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default BookConsultationModal
