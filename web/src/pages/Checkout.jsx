import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchSettings, validateCoupon, clearCoupon, fetchAllCoupons } from '../redux/slices/configSlice'
import { fetchCourseDetail } from '../redux/slices/courseSlice'
import { buyNow } from '../redux/slices/enrollmentSlice'
import CheckoutBreakdown from '../components/CheckoutBreakdown'
import { useLanguage } from '../context/LanguageContext'
import { API_BASE } from '../utils/apiBase'
import sanitizeDisplay from '../utils/textSanitize'
import { resolveCourseImage, getActivePlans, getCoursePricingSummary } from '../utils/courseMedia'

const Checkout = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { t } = useLanguage()

  const searchParams = new URLSearchParams(location.search)
  const urlCourseId = searchParams.get('course_id')
  const urlPlanId = searchParams.get('plan_id')
  const urlAcc = searchParams.get('acc')
  const urlAmount = searchParams.get('amount')

  const { settings, coupons, couponData, couponError, couponLoading } = useSelector((state) => state.config)
  const { currentCourse } = useSelector((state) => state.courses)
  const authUser = useSelector((state) => state.auth?.user)

  useEffect(() => {
    if (!location.state?.course && urlCourseId) {
      dispatch(fetchCourseDetail(urlCourseId))
    }
  }, [dispatch, location.state?.course, urlCourseId])

  const course = useMemo(() => {
    if (location.state?.course) return location.state.course
    if (currentCourse && (currentCourse._id === urlCourseId || currentCourse.slug === urlCourseId)) {
      return currentCourse
    }
    return urlCourseId ? { _id: urlCourseId, id: urlCourseId, title: 'Program Enrollment' } : {}
  }, [location.state?.course, currentCourse, urlCourseId])

  const selectedPlan = useMemo(() => {
    const statePlan = location.state?.selectedPlan || location.state?.plan
    if (statePlan) {
      const price = Number(statePlan.effectivePrice ?? statePlan.salePrice ?? statePlan.price ?? 0)
      return {
        id: statePlan._id || statePlan.id || '',
        _id: statePlan._id || statePlan.id || '',
        name: statePlan.name || statePlan.title || 'Selected Plan',
        durationLabel: statePlan.durationLabel || '',
        price: Number.isFinite(price) ? price : 0
      }
    }

    const activePlans = getActivePlans(course)
    if (activePlans.length > 0) {
      const matched = urlPlanId
        ? activePlans.find((p) => String(p._id || p.id) === String(urlPlanId))
        : activePlans[0]
      const chosen = matched || activePlans[0]
      return {
        id: chosen._id || chosen.id || '',
        _id: chosen._id || chosen.id || '',
        name: chosen.name || 'Standard Plan',
        durationLabel: chosen.durationLabel || '',
        price: chosen.effectivePrice
      }
    }

    const summary = getCoursePricingSummary(course)
    const fallbackPrice = urlAmount ? Number(urlAmount) : summary.price
    return {
      id: urlPlanId || '',
      _id: urlPlanId || '',
      name: 'Standard Access',
      durationLabel: '',
      price: Number.isFinite(fallbackPrice) ? fallbackPrice : 0
    }
  }, [location.state, course, urlPlanId, urlAmount])

  const accParam = urlAcc || location.state?.acc || ''

  const [formData, setFormData] = useState(() => {
    let savedUser = null
    try {
      const lsUser =
        localStorage.getItem('divyam_user') ||
        localStorage.getItem('user') ||
        localStorage.getItem('userInfo')
      if (lsUser) savedUser = JSON.parse(lsUser)
    } catch {
      // ignore invalid JSON
    }

    return {
      fullName: savedUser?.fullName || savedUser?.name || '',
      email: savedUser?.email || '',
      phone: savedUser?.phone || savedUser?.mobile || '',
      company:
        (savedUser && (savedUser.company?.name || (typeof savedUser.company === 'string' ? savedUser.company : ''))) ||
        '',
      gst: savedUser?.gst || '',
      coupon: ''
    }
  })

  useEffect(() => {
    if (!authUser) return
    setFormData((prev) => ({
      ...prev,
      fullName: prev.fullName || authUser.fullName || authUser.name || '',
      email: prev.email || authUser.email || '',
      phone: prev.phone || authUser.phone || authUser.mobile || '',
      company:
        prev.company ||
        authUser.company?.name ||
        (typeof authUser.company === 'string' ? authUser.company : '') ||
        '',
      gst: prev.gst || authUser.company?.gstNumber || ''
    }))
  }, [authUser])

  const [isVerified, setIsVerified] = useState(false)
  const [showOTPModal, setShowOTPModal] = useState(false)
  const [otp, setOtp] = useState('')
  const [sendingOtp, setSendingOtp] = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const [otpMessage, setOtpMessage] = useState('')
  const [processingPayment, setProcessingPayment] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)

  const basePrice = selectedPlan.price
  const gstRate = Number(settings?.gstRate ?? 0.18)
  const discount = couponData
    ? couponData.discountType === 'percentage'
      ? (basePrice * couponData.discountPercent) / 100
      : couponData.discountAmount
    : 0
  const discountedBase = Math.max(0, basePrice - discount)
  const gstAmount = discountedBase * gstRate
  const total = discountedBase + gstAmount
  const formatCurrency = (v) =>
    `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchSettings())
    dispatch(fetchAllCoupons())
    dispatch(clearCoupon())
  }, [dispatch])

  useEffect(() => {
    const localUser = (() => {
      try {
        return JSON.parse(localStorage.getItem('divyam_user') || '{}')
      } catch {
        return {}
      }
    })()
    const verified = Boolean(
      authUser?.isVerified ||
        authUser?.verified ||
        authUser?.emailVerified ||
        localUser?.isVerified ||
        localUser?.verified ||
        localUser?.emailVerified
    )
    setIsVerified(verified)
  }, [authUser])

  const loadRazorpayScript = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve(true)
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => reject(new Error('Razorpay SDK failed to load'))
      document.body.appendChild(script)
    })

  const handlePayment = async () => {
    if (!formData.fullName.trim() || !formData.email.trim()) {
      alert('Please enter your full name and email address to proceed.')
      return
    }

    setProcessingPayment(true)
    try {
      await loadRazorpayScript()
    } catch {
      setProcessingPayment(false)
      alert('Payment SDK failed to load. Please check your connection and try again.')
      return
    }

    try {
      const payload = {
        courseId: course._id || course.id || '',
        guestEmail: formData.email,
        guestName: formData.fullName,
        couponCode: formData.coupon || '',
        is_verify: Boolean(isVerified),
        coursePlanId: selectedPlan.id || selectedPlan._id || ''
      }

      if (accParam) payload.acc = accParam

      const chkRes = await fetch(`${API_BASE}/checkout/check-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const chkData = await chkRes.json()
      if (!chkRes.ok || !chkData?.success || !chkData?.is_valid) {
        setProcessingPayment(false)
        alert(chkData?.message || chkData?.data?.message || 'Order cannot be placed')
        return
      }

      const razor = chkData?.razorpay || {}
      const rKey = razor.key || settings?.RAZORPAY_KEY_ID || settings?.settings?.RAZORPAY_KEY_ID
      const order = razor.order || {}
      const rAmount = order.amount != null ? order.amount : Math.round(total * 100)

      const options = {
        key: rKey,
        amount: rAmount,
        currency: razor.currency || 'INR',
        name: 'Dr. Jai Prakash Arya Academy',
        description: course.title || 'Program Enrollment',
        order_id: order.id,
        handler: async function (response) {
          try {
            const buyPayload = {
              courseId: course._id || course.id || '',
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
              guestEmail: formData.email,
              guestName: formData.fullName,
              paymentProvider: 'razorpay',
              coursePlanId: selectedPlan.id || selectedPlan._id || '',
              couponCode: formData.coupon || '',
              company: formData.company,
              gst: formData.gst
            }

            if (accParam) buyPayload.acc = accParam
            await dispatch(buyNow(buyPayload)).unwrap()
            setShowSuccessModal(true)
          } catch (error) {
            alert(error || 'Payment succeeded but enrollment failed. Please contact support.')
          } finally {
            setProcessingPayment(false)
          }
        },
        modal: {
          ondismiss: () => setProcessingPayment(false)
        },
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone
        },
        notes: {
          courseId: course._id || '',
          planId: selectedPlan.id || ''
        },
        theme: { color: '#0B315B' }
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      setProcessingPayment(false)
      alert(err?.message || 'Order creation failed')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (name === 'coupon' && value) {
      dispatch(validateCoupon(value))
    } else if (name === 'coupon' && !value) {
      dispatch(clearCoupon())
    }
  }

  const handleApplyCoupon = () => {
    if (formData.coupon) {
      dispatch(validateCoupon(formData.coupon))
    }
  }

  const sendOtp = async () => {
    if (!formData.email) {
      setOtpMessage('Please enter an email address first')
      return
    }
    setSendingOtp(true)
    setOtpMessage('')
    try {
      const res = await fetch(`${API_BASE}/sendotp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'Failed to send OTP')
      if (data?.is_verify) {
        setIsVerified(true)
        setOtpMessage('Email already verified')
        setShowOTPModal(false)
      } else {
        setOtpMessage(data?.message || 'OTP sent — check your inbox')
        setShowOTPModal(true)
      }
    } catch (err) {
      setOtpMessage(err.message || 'Network error')
    } finally {
      setSendingOtp(false)
    }
  }

  const verifyOtp = async () => {
    if (!otp) {
      setOtpMessage('Enter the OTP')
      return
    }
    setVerifyingOtp(true)
    setOtpMessage('')
    try {
      const res = await fetch(`${API_BASE}/verifyotp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, otp })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.message || 'OTP verification failed')
      setIsVerified(true)
      if (data?.data?.user) {
        try {
          localStorage.setItem('divyam_user', JSON.stringify(data.data.user))
        } catch {
          // ignore
        }
      }
      setOtpMessage('Email verified')
      setShowOTPModal(false)
      setOtp('')
    } catch (err) {
      setOtpMessage(err.message || 'Verification failed')
    } finally {
      setVerifyingOtp(false)
    }
  }

  const courseBanner = resolveCourseImage(course)

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#344054] pt-28 sm:pt-32 pb-20 font-inter selection:bg-[#0B315B] selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10 space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#0B315B]/15 text-xs font-bold text-[#0B315B] hover:border-[#14559A] transition-colors cursor-pointer shadow-2xs"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Back to Program</span>
          </button>

          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white text-[#0B315B] border border-[#0B315B]/12">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            256-Bit SSL Encrypted Checkout
          </span>
        </div>

        {/* Page Title */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Program Enrollment</span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0B315B] tracking-tight">
            Complete Your Registration
          </h1>
          <p className="text-sm text-[#344054]">
            Review your selected program plan and fill in your details below to get instant access.
          </p>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Enrollment Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handlePayment()
            }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Section 1: Learner Identity */}
            <div className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#0B315B] text-[#D6A63D] font-black text-xs flex items-center justify-center shrink-0">
                  01
                </span>
                <h2 className="text-lg font-extrabold text-[#0B315B]">Learner Details</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0B315B]">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder={t('enterName') || 'Enter your full name'}
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full bg-[#F8FAFD] border border-[#0B315B]/15 rounded-xl px-4 py-3 text-sm text-[#0B315B] placeholder:text-slate-400 focus:border-[#14559A] focus:bg-white outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0B315B]">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    value={formData.email}
                    disabled={isVerified}
                    onChange={handleChange}
                    className={`w-full bg-[#F8FAFD] border border-[#0B315B]/15 rounded-xl px-4 py-3 text-sm text-[#0B315B] placeholder:text-slate-400 focus:border-[#14559A] focus:bg-white outline-none transition-all ${
                      isVerified ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Email Verification */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {isVerified ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    ✓ Email Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={sendOtp}
                    disabled={sendingOtp || !formData.email}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border border-[#0B315B]/20 bg-[#F3F6FB] text-[#0B315B] hover:bg-[#0B315B] hover:text-white transition-colors cursor-pointer ${
                      sendingOtp || !formData.email ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {sendingOtp ? 'Sending OTP...' : 'Verify Email via OTP'}
                  </button>
                )}
                {otpMessage && <span className="text-xs text-[#14559A] font-medium">{otpMessage}</span>}
              </div>
            </div>

            {/* Section 2: Contact & Organization */}
            <div className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#0B315B] text-[#D6A63D] font-black text-xs flex items-center justify-center shrink-0">
                  02
                </span>
                <h2 className="text-lg font-extrabold text-[#0B315B]">Contact Information</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0B315B]">Phone Number</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3.5 rounded-l-xl bg-[#EEF4FC] border border-r-0 border-[#0B315B]/15 text-xs font-bold text-[#0B315B]">
                      +91
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      placeholder={t('phoneNumber') || '10-digit mobile number'}
                      value={formData.phone}
                      onChange={handleChange}
                      className="flex-1 bg-[#F8FAFD] border border-[#0B315B]/15 rounded-r-xl px-4 py-3 text-sm text-[#0B315B] placeholder:text-slate-400 focus:border-[#14559A] focus:bg-white outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0B315B]">Institution / Organization (Optional)</label>
                  <input
                    type="text"
                    name="company"
                    placeholder="College, university, or organization"
                    value={formData.company}
                    onChange={handleChange}
                    className="w-full bg-[#F8FAFD] border border-[#0B315B]/15 rounded-xl px-4 py-3 text-sm text-[#0B315B] placeholder:text-slate-400 focus:border-[#14559A] focus:bg-white outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: GST & Coupon */}
            <div className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#0B315B] text-[#D6A63D] font-black text-xs flex items-center justify-center shrink-0">
                  03
                </span>
                <h2 className="text-lg font-extrabold text-[#0B315B]">Promotional Coupon &amp; Tax</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0B315B]">GSTIN (Optional)</label>
                  <input
                    type="text"
                    name="gst"
                    placeholder="Enter GST number if applicable"
                    value={formData.gst}
                    onChange={handleChange}
                    className="w-full bg-[#F8FAFD] border border-[#0B315B]/15 rounded-xl px-4 py-3 text-sm text-[#0B315B] placeholder:text-slate-400 focus:border-[#14559A] focus:bg-white outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0B315B]">Promotional Coupon</label>
                  <div className="flex gap-2">
                    <select
                      name="coupon"
                      value={formData.coupon}
                      onChange={handleChange}
                      className="flex-1 bg-[#F8FAFD] border border-[#0B315B]/15 rounded-xl px-3.5 py-3 text-sm text-[#0B315B] focus:border-[#14559A] focus:bg-white outline-none transition-all"
                    >
                      <option value="">Select Coupon</option>
                      {Array.isArray(coupons) &&
                        coupons.map((c) => (
                          <option key={c._id} value={c.code}>
                            {c.code} — {c.discountType === 'percentage' ? `${c.discountPercent}% OFF` : `₹${c.discountAmount} OFF`}
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !formData.coupon}
                      className={`px-4 py-3 rounded-xl bg-[#0B315B] text-white text-xs font-bold hover:bg-[#14559A] transition-colors cursor-pointer ${
                        couponLoading || !formData.coupon ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                  {couponError && <p className="text-xs text-red-600 font-medium pt-1">{couponError}</p>}
                  {couponData && (
                    <p className="text-xs text-emerald-700 font-bold pt-1">
                      Coupon applied: −{formatCurrency(discount)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Pay Now CTA */}
            <button
              type="submit"
              disabled={processingPayment}
              className={`w-full py-4 px-6 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
                processingPayment ? 'opacity-60 cursor-not-allowed' : ''
              }`}
            >
              <span>{processingPayment ? 'Processing...' : `Pay ${formatCurrency(total)} & Enroll Now`}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>

          {/* Right Column: Sticky Course Summary & Breakdown */}
          <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
            <div className="bg-white border border-[#0B315B]/10 rounded-3xl overflow-hidden shadow-xs">
              <div className="aspect-[16/9] bg-[#EBF1F8] relative overflow-hidden">
                <img
                  src={courseBanner}
                  alt={sanitizeDisplay(course.title || 'Program')}
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = '/images/programs-workshop.jpg'
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B315B]/65 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 text-white">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D6A63D] text-[#0B315B] mb-1.5">
                    {sanitizeDisplay(selectedPlan.name)}
                    {selectedPlan.durationLabel ? ` • ${selectedPlan.durationLabel}` : ''}
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold leading-snug line-clamp-2">
                    {sanitizeDisplay(course.title || 'Program Enrollment')}
                  </h3>
                </div>
              </div>
              <div className="p-5 flex items-center justify-between text-xs text-[#344054]">
                {(course.instructorId?.fullName || course.instructorId?.name || course.instructor?.name) ? (
                  <span>
                    Instructor:{' '}
                    <strong className="text-[#0B315B]">
                      {sanitizeDisplay(course.instructorId?.fullName || course.instructorId?.name || course.instructor?.name)}
                    </strong>
                  </span>
                ) : (
                  <span />
                )}
                <Link to="/courses" className="font-bold text-[#14559A] hover:underline">
                  Change Program
                </Link>
              </div>
            </div>

            <CheckoutBreakdown
              basePrice={basePrice}
              discount={discount}
              gstRate={gstRate}
              couponData={couponData}
            />
          </aside>
        </div>
      </div>

      {/* OTP Verification Modal */}
      {showOTPModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B315B]/50 backdrop-blur-xs px-4">
          <div className="bg-white border border-[#0B315B]/15 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl space-y-4">
            <h3 className="text-xl font-black text-[#0B315B]">Verify Email OTP</h3>
            <p className="text-xs sm:text-sm text-[#344054]">
              Enter the verification code sent to <strong className="text-[#0B315B]">{formData.email}</strong>
            </p>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="w-full px-4 py-3 rounded-xl bg-[#F8FAFD] border border-[#0B315B]/15 text-sm text-[#0B315B] outline-none focus:border-[#14559A]"
            />
            {otpMessage && <p className="text-xs text-[#14559A] font-medium">{otpMessage}</p>}
            <div className="flex gap-3 justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowOTPModal(false)
                  setOtp('')
                  setOtpMessage('')
                }}
                className="px-4 py-2 rounded-xl border border-[#0B315B]/20 text-xs font-bold text-[#344054] hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={verifyOtp}
                disabled={verifyingOtp}
                className={`px-5 py-2 rounded-xl bg-[#0B315B] text-white text-xs font-bold hover:bg-[#14559A] cursor-pointer ${
                  verifyingOtp ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {verifyingOtp ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enrollment Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B315B]/60 backdrop-blur-xs px-4">
          <div className="bg-white border border-[#0B315B]/15 rounded-3xl p-8 sm:p-10 max-w-md w-full text-center shadow-2xl space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#D6A63D]">
                Enrollment Confirmed
              </span>
              <h3 className="text-2xl font-black text-[#0B315B]">Welcome to the Program!</h3>
              <p className="text-sm text-[#344054]">
                Your enrollment in <strong>{sanitizeDisplay(course.title)}</strong> is active. You can start learning right away.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/dashboard/my-courses')}
              className="w-full py-3.5 px-6 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              Go to My Courses →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Checkout
