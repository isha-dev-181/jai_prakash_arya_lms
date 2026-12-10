import React, { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
const AboutUs = lazy(() => import('./pages/AboutUs'))
const Services = lazy(() => import('./pages/Services'))
const Courses = lazy(() => import('./pages/Courses'))
const Forum = lazy(() => import('./pages/Forum'))
const Gigs = lazy(() => import('./pages/Gigs'))
const News = lazy(() => import('./pages/News'))
const NewsDetail = lazy(() => import('./pages/NewsDetail'))
const PersonalityTest = lazy(() => import('./pages/PersonalityTest'))
const CourseDetail = lazy(() => import('./pages/CourseDetail'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Profile = lazy(() => import('./pages/Profile'))
const Purchases = lazy(() => import('./pages/Purchases'))
const MyCourses = lazy(() => import('./pages/MyCourses'))
const DashboardCourses = lazy(() => import('./pages/DashboardCourses'))
const DashboardPersonality = lazy(() => import('./pages/DashboardPersonality'))
const DashboardForum = lazy(() => import('./pages/DashboardForum'))
const DashboardNews = lazy(() => import('./pages/DashboardNews'))
const DashboardSupport = lazy(() => import('./pages/DashboardSupport'))
const DashboardMessages = lazy(() => import('./pages/DashboardMessages'))
const DashboardCoursePlayer = lazy(() => import('./pages/DashboardCoursePlayer'))
const DeviceApprovalPending = lazy(() => import('./pages/DeviceApprovalPending'))
const DashboardJobPosts = lazy(() => import('./pages/DashboardJobPosts'))
const JobDetail = lazy(() => import('./pages/JobDetail'))
const MyForum = lazy(() => import('./pages/MyForum'))
const MySubmissions = lazy(() => import('./pages/MySubmissions'))
const DashboardQuiz = lazy(() => import('./pages/DashboardQuiz'))
const DashboardAssignment = lazy(() => import('./pages/DashboardAssignment'))
const DashboardReading = lazy(() => import('./pages/DashboardReading'))
import SessionExpiredPopup from './components/SessionExpiredPopup'
import ProtectedRoute from './components/ProtectedRoute'
const DashboardLiveClasses = lazy(() => import('./pages/DashboardLiveClasses'))
const Contact = lazy(() => import('./pages/Contact'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'))
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'))
import { TrackerProvider } from './components/ActivityTracker'
import BookConsultationModal from './components/BookConsultationModal'
import { getBrowserDeviceId } from './utils/deviceId'

import GlobalChatButton from './components/dashboard/GlobalChatButton'
// import Preloader from './components/Preloader'
import Lenis from '@studio-freight/lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Global Fetch Interceptor for Session Expiry & Seamless Token Refresh across all Redux Thunks
const originalFetch = window.fetch;
let activeRefreshPromise = null;

window.fetch = async function (input, init = {}) {
  const token = localStorage.getItem('divyam_token');
  const refreshToken = localStorage.getItem('divyam_refresh');

  const headers = new Headers(init.headers || {});
  headers.set('x-device-id', getBrowserDeviceId());

  // Attach auth headers if not already attached and token is present
  if (token && !headers.has('Authorization') && !headers.has('authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (token && !headers.has('x-access-token')) {
    headers.set('x-access-token', token);
  }
  if (refreshToken && !headers.has('x-refresh-token')) {
    headers.set('x-refresh-token', refreshToken);
  }

  const updatedInit = {
    ...init,
    headers,
    credentials: init.credentials || 'include',
  };

  let response;
  try {
    response = await originalFetch(input, updatedInit);
  } catch (err) {
    throw err;
  }

  // Capture rotated tokens from response headers
  const newAccess = response.headers?.get?.('x-access-token');
  const newRefresh = response.headers?.get?.('x-refresh-token');
  if (newAccess) localStorage.setItem('divyam_token', newAccess);
  if (newRefresh) localStorage.setItem('divyam_refresh', newRefresh);

  if (response.status === 401) {
    try {
      const resClone = response.clone();
      const data = await resClone.json();
      if (data && data.isNewDeviceLogin) {
        window.dispatchEvent(
          new CustomEvent("sessionExpired", {
            detail: {
              message: data.message || "Your session has expired due to a login from another device. Please log in again.",
            },
          })
        );
        return response;
      }
    } catch (e) {
      // not JSON or body reading failed
    }

    // Try refreshing the token if we have a refresh token and this request wasn't already a refresh call
    const urlStr = typeof input === 'string' ? input : input?.url || '';
    if (refreshToken && !urlStr.includes('/refresh-token') && !urlStr.includes('/login')) {
      if (!activeRefreshPromise) {
        const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
        const BASE_URL = rawBase.replace(/\/api\/v1\/?$/, '');
        activeRefreshPromise = originalFetch(`${BASE_URL}/refresh-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-refresh-token': refreshToken,
          },
          credentials: 'include',
          body: JSON.stringify({ refreshToken }),
        })
          .then(async (r) => {
            if (!r.ok) throw new Error('Refresh failed');
            const resData = await r.json();
            const freshAccess = resData.data?.accessToken || resData.accessToken || r.headers.get('x-access-token');
            const freshRefresh = resData.data?.refreshToken || resData.refreshToken || r.headers.get('x-refresh-token');
            if (freshAccess) localStorage.setItem('divyam_token', freshAccess);
            if (freshRefresh) localStorage.setItem('divyam_refresh', freshRefresh);
            return freshAccess;
          })
          .finally(() => {
            activeRefreshPromise = null;
          });
      }

      try {
        const freshToken = await activeRefreshPromise;
        if (freshToken) {
          headers.set('Authorization', `Bearer ${freshToken}`);
          headers.set('x-access-token', freshToken);
          return await originalFetch(input, { ...updatedInit, headers });
        }
      } catch (refreshErr) {
        console.warn('Session refresh failed:', refreshErr);
      }
    }
  }

  return response;
};

const AppContent = () => {
  const location = useLocation()
  const [isLoaded, setIsLoaded] = React.useState(true) // Initialized to true to bypass preloader

  // Tactical Path Matching
  const isDashboard = location.pathname.startsWith('/dashboard')
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/reset-password' || location.pathname === '/checkout'
  const isCleanPage = isDashboard || isAuthPage

  const lenisRef = React.useRef(null)

  useEffect(() => {
    // 1. Initialize Lenis Smooth Scroll ONCE
    const lenis = new Lenis({
      duration: 0.36,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    })
    lenisRef.current = lenis

    // 2. Synchronize Lenis with GSAP ScrollTrigger
    lenis.on('scroll', () => {
      ScrollTrigger.update()
    })

    const updateLenis = (time) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updateLenis)

    return () => {
      lenis.destroy()
      gsap.ticker.remove(updateLenis)
    }
  }, [])

  // 6. Global refresh helpers: run ScrollTrigger.refresh on load, fonts ready, and a few delayed ticks
  useEffect(() => {
    const doRefresh = () => {
      try { ScrollTrigger.refresh(); console.debug('[App] ScrollTrigger.refresh() called') } catch (e) { /* ignore */ }
      try { if (lenisRef.current) lenisRef.current.raf(performance.now()) } catch (e) { /* ignore */ }
      try { window.dispatchEvent(new Event('resize')); console.debug('[App] dispatched resize') } catch (e) { }
    }

    const onLoad = () => doRefresh()
    window.addEventListener('load', onLoad)

    // rAF + delayed attempts to catch late-loading images/fonts
    requestAnimationFrame(doRefresh)
    const t1 = setTimeout(doRefresh, 150)
    const t2 = setTimeout(doRefresh, 600)

    if (document?.fonts?.ready) {
      document.fonts.ready.then(doRefresh).catch(() => { })
    }

    return () => {
      window.removeEventListener('load', onLoad)
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  // 7. Auto-refresh when DOM changes, images load, or viewport resizes (debounced)
  useEffect(() => {
    let refreshTimer = null
    const doRefresh = () => {
      try {
        ScrollTrigger.refresh()
      } catch (e) { /* ignore */ }
    }

    const scheduleRefresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer)
      refreshTimer = setTimeout(() => {
        doRefresh()
      }, 150) // Stable debounce prevents continuous layout thrashing
    }

    // Observe DOM mutations ONLY for child additions/removals (never observe attributes)
    let observer
    try {
      observer = new MutationObserver(scheduleRefresh)
      observer.observe(document.body, { childList: true, subtree: true })
    } catch (e) {
      observer = null
    }

    // Listen for image loads that may change layout
    const imgs = Array.from(document.images || [])
    const imgListeners = []
    imgs.forEach((img) => {
      if (!img.complete) {
        const cb = () => scheduleRefresh()
        img.addEventListener('load', cb, { once: true })
        imgListeners.push({ img, cb })
      }
    })

    // Resize -> refresh
    window.addEventListener('resize', scheduleRefresh)

    // Fallback: a couple of delayed attempts
    const d1 = setTimeout(scheduleRefresh, 300)
    const d2 = setTimeout(scheduleRefresh, 1200)

    return () => {
      if (observer) observer.disconnect()
      imgListeners.forEach(({ img, cb }) => img.removeEventListener('load', cb))
      window.removeEventListener('resize', scheduleRefresh)
      clearTimeout(d1)
      clearTimeout(d2)
      if (refreshTimer) clearTimeout(refreshTimer)
    }
  }, [])

  // 3. Handle Route Changes (Reset Scroll and Refresh)
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    }

    // Refresh ScrollTrigger after a short delay to allow components to mount
    const timer = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 100)

    return () => clearTimeout(timer)
  }, [location.pathname])

  // 4. Global Zoom Protection Protocol
  useEffect(() => {
    const handleKeydown = (e) => {
      // Disable Ctrl + (+, -, 0)
      if (e.ctrlKey && (e.key === '=' || e.key === '-' || e.key === '+' || e.key === '0')) {
        e.preventDefault()
      }
    }

    const handleWheel = (e) => {
      // Disable Ctrl + MouseWheel
      if (e.ctrlKey) {
        e.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeydown)
    window.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      window.removeEventListener('keydown', handleKeydown)
      window.removeEventListener('wheel', handleWheel)
    }
  }, [])

  // 5. Global Site Reveal Logic (Prevents Refresh Flicker)
  useEffect(() => {
    if (isLoaded) {
      gsap.to('#content-wrapper', {
        opacity: 1,
        pointerEvents: 'auto',
        duration: 0.8,
        ease: 'power2.out'
      })
    }
  }, [isLoaded])

  // 6. Force content wrapper visible and trigger reflow as a last-resort fix
  useEffect(() => {
    const el = document.getElementById('content-wrapper')
    if (!el) return

    try {
      el.style.opacity = '1'
      el.style.pointerEvents = 'auto'
      // tiny transition to ensure the browser applies styles
      el.style.transition = 'opacity 0.06s linear'
      // Force a reflow
      // eslint-disable-next-line no-unused-expressions
      void el.offsetHeight
      console.debug('[App] content-wrapper forced visible')
    } catch (e) {
      /* ignore */
    }

    const t = setTimeout(() => {
      try { ScrollTrigger.refresh(); console.debug('[App] forced refresh after forcing visibility') } catch (e) { }
    }, 80)

    return () => clearTimeout(t)
  }, [])

  return (
    <>
      {/* <Preloader onComplete={() => setIsLoaded(true)} /> */}

      {/* 1. Navbar stays fixed above the perspective wrap */}
      {!isCleanPage && <Navbar isLoaded={isLoaded} />}

      {/* 2. Main Site Content Wrapper (Perspective Ready) */}
      <div
        id="content-wrapper"
        className={`relative min-h-screen origin-right ${isCleanPage ? 'bg-dark' : ''} opacity-0 pointer-events-none`}
      >
        <main>
          <Suspense
            fallback={
              <div className="min-h-screen bg-[#F3F6FB] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[#0B315B]/20 border-t-[#0B315B] rounded-full animate-spin" />
              </div>
            }
          >
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home isLoaded={isLoaded} />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/about-us" element={<Navigate to="/about" replace />} />
            <Route path="/services" element={<Services />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/forum" element={<Forum />} />
            <Route path="/gig" element={<Gigs />} />
            <Route path="/news" element={<News />} />
            <Route path="/news/:id" element={<NewsDetail />} />
            <Route path="/course-detail/:id" element={<CourseDetail />} />
            <Route path="/personality-test" element={<PersonalityTest />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsAndConditions />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/checkout" element={<Checkout />} />

            {/* Nested Tactical Dashboard (v2.1 Routing) */}
            <Route path="/dashboard" element={<ProtectedRoute />}>
              <Route index element={<Dashboard />} />
              <Route path="profile" element={<Profile />} />
              <Route path="purchases" element={<Purchases />} />
              <Route path="my-courses" element={<MyCourses />} />
              <Route path="device-approval" element={<DeviceApprovalPending />} />
              <Route path="live-classes" element={<DashboardLiveClasses />} />
              <Route path="courses" element={<DashboardCourses />} />
              <Route path="personality-test" element={<DashboardPersonality />} />
              <Route path="forum" element={<DashboardForum />} />
              <Route path="news" element={<DashboardNews />} />
              <Route path="support" element={<DashboardSupport />} />
              <Route path="messages" element={<DashboardMessages />} />
              <Route path="course/:id" element={<DashboardCoursePlayer />} />
              <Route path="quiz/:courseId/:id" element={<DashboardQuiz />} />
              <Route path="quiz/:id" element={<DashboardQuiz />} />
              <Route path="assignment/:courseId/:id" element={<DashboardAssignment />} />
              <Route path="reading/:courseId/:id" element={<DashboardReading />} />
              <Route path="job-posts" element={<DashboardJobPosts />} />
              <Route path="job/:id" element={<JobDetail />} />
              <Route path="my-forum" element={<MyForum />} />
              <Route path="my-submissions" element={<MySubmissions />} />


            </Route>

            {/* Tactical Redirects for Legacy Paths */}
            <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
            <Route path="/purchases" element={<Navigate to="/dashboard/purchases" replace />} />
            <Route path="/my-courses" element={<Navigate to="/dashboard/my-courses" replace />} />
            <Route path="/dashboard-home" element={<Navigate to="/dashboard" replace />} />

          </Routes>
          </Suspense>
        </main>
        {!isCleanPage && <Footer />}
      </div>

      {/* Support Protocol - Persistent on Dashboards (Excluded on Messages page) */}
      {isDashboard && location.pathname !== '/dashboard/messages' && location.pathname !== '/dashboard/device-approval' && <GlobalChatButton />}
    </>
  )
}

const App = () => {
  const [sessionExpired, setSessionExpired] = React.useState(false);
  const [sessionExpiredMsg, setSessionExpiredMsg] = React.useState("");

  useEffect(() => {
    const handleSessionExpired = (e) => {
      setSessionExpired(true);
      setSessionExpiredMsg(e.detail?.message || "Session expired");
    };

    window.addEventListener("sessionExpired", handleSessionExpired);
    return () => window.removeEventListener("sessionExpired", handleSessionExpired);
  }, []);

  const handlePopupClose = () => {
    setSessionExpired(false);

    // Clear user data
    localStorage.removeItem("divyam_token");
    localStorage.removeItem("divyam_user");
    localStorage.removeItem("divyam_refresh");

    // Redirect the user to the login page
    window.location.href = "/login";
  };

  return (
    <BrowserRouter>
      <TrackerProvider>
        <AppContent />
        <SessionExpiredPopup
          isOpen={sessionExpired}
          message={sessionExpiredMsg}
          onClose={handlePopupClose}
        />
        <BookConsultationModal />
      </TrackerProvider>
    </BrowserRouter>
  )
}

export default App
