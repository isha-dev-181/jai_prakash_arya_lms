import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { registerUser, googleLoginUser, clearAuthError, sendOtp, verifyOtp } from '../redux/slices/authSlice'
import { useGoogleLogin } from '@react-oauth/google'
import { useLanguage } from '../context/LanguageContext'
import LanguageSelector from '../components/LanguageSelector'
import DivyamLogo from '../components/DivyamLogo'
import './Signup.css'

const Signup = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { loading, error, token, otpVerified: otpVerifiedStore } = useSelector((state) => state.auth)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [localError, setLocalError] = useState(null)
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')

  const [sendingOtp, setSendingOtp] = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)

  // Redirect if already logged in
  useEffect(() => {
    if (token) navigate('/dashboard', { replace: true })
  }, [token, navigate])

  // Clear errors on any field change
  useEffect(() => {
    if (error) dispatch(clearAuthError())
    if (localError) setLocalError(null)
  }, [name, email, password, confirm])

  useEffect(() => {
    // Reset OTP state when email changes
    setOtpSent(false)
    setOtpCode('')
  }, [email])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password.trim()) return
    if (password !== confirm) {
      setLocalError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters')
      return
    }
    // include is_verify flag based on OTP verification state (from Redux)
    dispatch(registerUser({ name: name.trim(), fullName: name.trim(), email: email.trim(), password, is_verify: !!otpVerifiedStore }))
  }

  const handleSendOtp = async () => {
    if (!email || !email.includes('@')) {
      setLocalError('Enter a valid email to send OTP')
      return
    }
    setSendingOtp(true)
    try {
      const res = await dispatch(sendOtp({ email: email.trim() })).unwrap()
      // API returns success message
      setOtpSent(true)
    } catch (err) {
      setLocalError(err || 'Failed to send OTP')
    } finally {
      setSendingOtp(false)
    }
  }

  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.length < 4) {
      setLocalError('Enter the OTP')
      return
    }
    setVerifyingOtp(true)
    try {
      const res = await dispatch(verifyOtp({ email: email.trim(), otp: otpCode.trim() })).unwrap()
      setLocalError(null)
    } catch (err) {
      setLocalError(err || 'OTP verification failed')
    } finally {
      setVerifyingOtp(false)
    }
  }

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const token = tokenResponse?.access_token;
        if (!token) return;

        let googleUser = {};
        try {
          const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${token}` },
          });
          googleUser = await userInfoRes.json();
        } catch (e) {
          // Proceed with token even if client userInfo fetch fails
        }

        const result = await dispatch(googleLoginUser({
          googleAccessToken: token,
          accessToken: token,
          email: googleUser.email,
          fullName: googleUser.name || googleUser.given_name || 'Google User',
          deviceId: 'browser',
          platform: 'web'
        }));

        if (googleLoginUser.fulfilled.match(result)) {
          navigate('/dashboard', { replace: true });
        }
      } catch (err) {
        console.error('Google User Info Error:', err);
      }
    },
    onError: (error) => console.log('Login Failed:', error),
  });

  const displayError = localError || error

  return (
    <div className="signup-container">
      {/* Left Section: Signup Form */}
      <div className="signup-left">
        <div className="flex items-center justify-between w-full mb-8">
          <Link to="/" className="signup-logo group flex items-center gap-2.5">
            <DivyamLogo size="w-11 h-11" rounded="rounded-xl" />
            <span className="font-newsreader italic text-2xl font-bold tracking-tight text-slate-900">Divyam Fincap Services</span>
          </Link>
          <LanguageSelector />
        </div>

        <div className="signup-form-wrap">
          <h1 className="signup-title">{t('joinTheCircleTitle')}</h1>
          <p className="signup-subtitle">{t('signupSubtitle')}</p>

          <button
            type="button"
            className="google-btn"
            onClick={() => {
              const cid = import.meta.env.VITE_GOOGLE_CLIENT_ID;
              if (!cid || cid.includes('dummy')) {
                alert('Google Sign-In is not configured yet. Please use email and password to sign up.');
                return;
              }
              handleGoogleLogin();
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.07-3.71 1.07-2.85 0-5.27-1.92-6.13-4.51H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.87 14.13c-.22-.67-.35-1.38-.35-2.13s.13-1.46.35-2.13V7.03H2.18C1.43 8.53 1 10.21 1 12s.43 3.47 1.18 4.97l3.69-2.84z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.03l3.69 2.84c.86-2.59 3.28-4.51 6.13-4.51z" fill="#EA4335" />
            </svg>
            {t('joinWithGoogle')}
          </button>

          <div className="divider">
            <span>{t('orCreateAccount')}</span>
          </div>

          {/* Error Banner */}
          {displayError && (
            <div className="auth-error-banner">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {displayError}
            </div>
          )}

          <form className="signup-form" onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">{t('fullName')}</label>
              <input
                id="signup-name"
                type="text"
                className="signup-input"
                placeholder="Aurelius Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-email">{t('emailAddress')}</label>
              <input
                id="signup-email"
                type="email"
                className="signup-input"
                placeholder="learner@nexprism.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <div className="mt-2 flex items-center gap-3">
                <button type="button" onClick={handleSendOtp} disabled={sendingOtp} className={`px-4 py-2 bg-amber-400 text-white rounded-xl font-bold font-jetbrains text-xs ${sendingOtp ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {sendingOtp ? t('sendingOtpBtn') : (otpSent ? t('resendOtpBtn') : t('sendOtpBtn'))}
                </button>
                {otpSent && (
                  <div className="flex items-center gap-2">
                    <input value={otpCode} onChange={(e) => setOtpCode(e.target.value)} placeholder={t('enterOtpPlaceholder')} className="signup-input !p-2 !h-9 !w-40" />
                    <button type="button" onClick={handleVerifyOtp} disabled={verifyingOtp} className={`px-3 py-2 bg-amber-400 text-white rounded-xl font-bold font-jetbrains text-xs ${verifyingOtp ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      {verifyingOtp ? t('verifyingBtn') : (otpVerifiedStore ? t('verifiedBtn') : t('verifyBtn'))}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-password">{t('password')}</label>
              <div className="password-field-wrap">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`signup-input ${password && confirm && password !== confirm ? 'signup-input--error' : ''}`}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="signup-confirm">{t('confirmPassword')}</label>
              <div className="password-field-wrap">
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  className={`signup-input ${password && confirm && password !== confirm ? 'signup-input--error' : ''}`}
                  placeholder="••••••••"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              {/* Inline match indicator */}
              {confirm && (
                <span className={`password-match-hint ${password === confirm ? 'password-match-hint--ok' : 'password-match-hint--err'}`}>
                  {password === confirm ? '✓ Passwords match' : '✗ Passwords do not match'}
                </span>
              )}
            </div>

            <button
              type="submit"
              className={`signin-btn ${loading ? 'signin-btn--loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="signin-spinner" />
                  CREATING ACCOUNT...
                </>
              ) : (
                t('createAccount')
              )}
            </button>
          </form>

          <div className="signup-text">
            {t('alreadyHaveAccount')} <Link to="/login" className="signup-link">{t('signIn')}</Link>
          </div>
        </div>

        <div className="signup-footer">
          © 2026 DIVYAM FINCAP SERVICES. ALL RIGHTS RESERVED.
        </div>
      </div>

      {/* Right Section: Visual/Info */}
      <div className="signup-right">
        <div className="system-status">
          <div className="status-dot"></div>
          ENROLLMENT ACTIVE
        </div>

        <div className="bg-text-wrap">
          <div className="bg-text">Build.</div>
          <div className="bg-text">Build.</div>
          <div className="bg-text">Build.</div>
        </div>

        <div className="testimonial-card">
          <p className="testimonial-quote">
            "Joining Divyam Fincap Services isn't just about learning; it's about entering an elite financial ecosystem designed for excellence in corporate lending and credit evaluation."
          </p>
        </div>

        <div className="stats-wrap">
          <div className="stat-item">
            <span className="stat-value">84k+</span>
            <span className="stat-label">{t('studentsEnrolled')}</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">Elite</span>
            <span className="stat-label">{t('accessTier')}</span>
          </div>
        </div>

        <p className="right-description">
          Unlock your financial career potential within a community that values deep credit analysis and financial precision.
        </p>

        <div className="nav-arrows">
          <button type="button" className="arrow-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button type="button" className="arrow-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Signup
