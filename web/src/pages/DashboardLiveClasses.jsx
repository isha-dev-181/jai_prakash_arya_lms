import React, { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import authorizedFetch from '../utils/apiClient'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardLoading from '../components/dashboard/DashboardLoading'
import { gsap } from 'gsap'
import { useLanguage } from '../context/LanguageContext'

const ZOOM_VERSION = '3.13.2'

const loadCdnScript = (src) => new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script')
    s.src = src
    s.async = false
    s.onload = resolve
    s.onerror = () => reject(new Error(`Failed to load: ${src}`))
    document.body.appendChild(s)
})

const loadCdnStyle = (href) => {
    if (document.querySelector(`link[href="${href}"]`)) return
    const l = document.createElement('link')
    l.rel = 'stylesheet'
    l.href = href
    document.head.appendChild(l)
}

const DashboardLiveClasses = () => {
    const { user } = useSelector(state => state.auth)
    const { t } = useLanguage()
    const [meetings, setMeetings] = useState([])
    const [loading, setLoading] = useState(true)
    const [joining, setJoining] = useState(false)
    const [error, setError] = useState(null)
    const [activeMeeting, setActiveMeeting] = useState(null)
    const [disconnectedMeeting, setDisconnectedMeeting] = useState(null)
    const inMeetingRef = useRef(false)

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const leftMeetingId = params.get('left')
        if (leftMeetingId) {
            try {
                const saved = sessionStorage.getItem(`zoom_meeting_${leftMeetingId}`)
                if (saved) {
                    setDisconnectedMeeting(JSON.parse(saved))
                    sessionStorage.removeItem(`zoom_meeting_${leftMeetingId}`)
                } else {
                    setDisconnectedMeeting({ id: leftMeetingId, topic: 'Live Class' })
                }
            } catch (e) {
                setDisconnectedMeeting({ id: leftMeetingId, topic: 'Live Class' })
            }
            const cleanUrl = window.location.pathname
            window.history.replaceState({}, '', cleanUrl)
            inMeetingRef.current = false
            document.body.classList.remove('zoom-active')
            setTimeout(() => {
                gsap.from('.disconnected-banner', { y: -20, opacity: 0, duration: 0.6, ease: 'power3.out' })
            }, 200)
        }

        fetchMeetings()
        const timer = setTimeout(() => {
            gsap.from('.live-reveal', { y: 20, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' })
        }, 300)
        return () => clearTimeout(timer)
    }, [])

    const fetchMeetings = async () => {
        try {
            setLoading(true)
            const response = await authorizedFetch('/zoom/meetings?type=upcoming')
            if (!response.ok) throw new Error('Sync failure')
            const data = await response.json()
            if (data.success && data.meetings?.meetings) {
                const fetchedMeetings = data.meetings.meetings
                setMeetings(fetchedMeetings)
                const now = new Date()
                const nearest = fetchedMeetings
                    .filter(m => new Date(m.start_time) > new Date(now.getTime() - 60 * 60000))
                    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))[0]
                if (nearest) setActiveMeeting(nearest)
            } else {
                setMeetings([])
            }
        } catch (err) {
            console.error("Meeting fetch failed:", err)
            setError("Unable to sync live class schedule.")
        } finally {
            setLoading(false)
        }
    }

    const startStreaming = async (meeting) => {
        if (!meeting || joining) return
        try {
            setJoining(true)
            setError(null)
            setDisconnectedMeeting(null)

            // Step 1: Get signature + sdkKey from backend
            const sigRes = await authorizedFetch('/zoom/signature', {
                method: 'POST',
                body: JSON.stringify({ meetingNumber: meeting.id, role: 0 })
            })
            const data = await sigRes.json().catch(() => ({}))
            const { signature, sdkKey } = data || {}

            if (!signature || !sdkKey) {
                if (meeting.join_url) {
                    window.open(meeting.join_url, '_blank')
                    setJoining(false)
                    return
                }
                throw new Error('Zoom SDK credentials (ZOOM_SDK_KEY / ZOOM_SDK_SECRET) are not configured on the backend.')
            }

            // Step 2: Load Zoom Web SDK from CDN
            loadCdnStyle(`https://source.zoom.us/${ZOOM_VERSION}/css/bootstrap.css`)
            loadCdnStyle(`https://source.zoom.us/${ZOOM_VERSION}/css/react-select.css`)

            await loadCdnScript('https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js')
            await loadCdnScript('https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js')
            await loadCdnScript('https://cdnjs.cloudflare.com/ajax/libs/redux/4.2.1/redux.min.js')
            await loadCdnScript('https://cdnjs.cloudflare.com/ajax/libs/redux-thunk/2.4.2/redux-thunk.min.js')
            await loadCdnScript('https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.21/lodash.min.js')
            await loadCdnScript(`https://source.zoom.us/zoom-meeting-${ZOOM_VERSION}.min.js`)

            const ZoomMtg = window.ZoomMtg
            if (!ZoomMtg) throw new Error('Zoom SDK failed to load from CDN.')

            if (inMeetingRef.current) {
                await new Promise((resolve) => {
                    ZoomMtg.leaveMeeting({
                        success: resolve,
                        error: resolve
                    })
                })
                inMeetingRef.current = false
                document.body.classList.remove('zoom-active')
                await new Promise((r) => setTimeout(r, 800))
            }

            ZoomMtg.setZoomJSLib(`https://source.zoom.us/${ZOOM_VERSION}/lib`, '/av')
            ZoomMtg.preLoadWasm()
            ZoomMtg.prepareWebSDK()

            try {
                sessionStorage.setItem(`zoom_meeting_${meeting.id}`, JSON.stringify(meeting))
            } catch (e) { }

            const leaveUrl = `${window.location.pathname}?left=${meeting.id}`

            document.body.classList.add('zoom-active')
            ZoomMtg.init({
                leaveUrl,
                disableInvite: true,
                isSupportNonverbal: false,
                isSupportBreakout: false,
                screenShare: true,
                success: () => {
                    ZoomMtg.join({
                        signature,
                        sdkKey,
                        meetingNumber: String(meeting.id),
                        userName: user?.fullName || user?.name || 'Student',
                        userEmail: user?.email || '',
                        passWord: meeting.password || '',
                        success: () => {
                            setJoining(false)
                            inMeetingRef.current = true
                        },
                        error: (err) => {
                            console.error('Join error:', err)
                            setJoining(false)
                            inMeetingRef.current = false
                            document.body.classList.remove('zoom-active')
                            try { sessionStorage.removeItem(`zoom_meeting_${meeting.id}`) } catch (e) { }
                            setError(`Join failed (${err.errorCode}): ${err.errorMessage}`)
                        }
                    })
                },
                error: (err) => {
                    console.error('Init error:', err)
                    setJoining(false)
                    inMeetingRef.current = false
                    document.body.classList.remove('zoom-active')
                    try { sessionStorage.removeItem(`zoom_meeting_${meeting.id}`) } catch (e) { }
                    setError(`SDK init error: ${JSON.stringify(err)}`)
                }
            })
        } catch (err) {
            console.error('startStreaming error:', err)
            setJoining(false)
            inMeetingRef.current = false
            document.body.classList.remove('zoom-active')
            setError(`Error: ${err.message}`)
        }
    }

    if (loading) return <DashboardLoading />

    return (
        <div className="min-h-screen bg-[#F3F6FB] text-[#344054] pb-20">
            <DashboardHeader />
            
            <main className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto">
                <div className="space-y-8">
                    {/* Header Section */}
                    <div className="space-y-2 live-reveal">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                            <span>{t('liveSignal') || 'Live Interactive Sessions'}</span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                            {t('liveClasses') || 'Live Classes'}
                        </h1>
                        <p className="text-sm md:text-base text-slate-600 max-w-2xl">
                            Join live interactive masterclasses, faculty Q&A, and practical case studies.
                        </p>
                    </div>

                    {/* Disconnected Banner */}
                    {disconnectedMeeting && (
                        <div className="disconnected-banner live-reveal p-6 rounded-2xl border border-amber-200 bg-amber-50/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="12" y1="8" x2="12" y2="12" />
                                        <line x1="12" y1="16" x2="12.01" y2="16" />
                                    </svg>
                                </div>
                                <div className="space-y-0.5">
                                    <h4 className="font-bold text-amber-900 text-sm">
                                        {t('meetingDisconnected') || 'Meeting Disconnected'}
                                    </h4>
                                    <p className="text-sm font-medium text-slate-800">
                                        {disconnectedMeeting.topic}
                                    </p>
                                    <p className="text-xs text-amber-700/80">
                                        {t('disconnectedDesc') || 'You have left or been disconnected from this session.'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                                <button
                                    onClick={() => startStreaming(disconnectedMeeting)}
                                    disabled={joining}
                                    className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50"
                                >
                                    {joining ? (t('reconnecting') || 'Reconnecting...') : `↩ ${t('rejoin') || 'Rejoin'}`}
                                </button>
                                <button
                                    onClick={() => setDisconnectedMeeting(null)}
                                    className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-all"
                                >
                                    {t('dismiss') || 'Dismiss'}
                                </button>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="live-reveal p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm flex items-center gap-3">
                            <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Active / Featured Live Class Hero Card */}
                    {activeMeeting ? (
                        <div className="live-reveal bg-white border border-slate-200/90 rounded-2xl p-6 md:p-10 shadow-sm relative overflow-hidden">
                            {/* Decorative background accent */}
                            <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-full blur-3xl -z-0 pointer-events-none opacity-80" />

                            <div className="relative z-10 space-y-6">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span>LIVE SESSION READY</span>
                                    </div>
                                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200/60">
                                        HD Broadcast
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 leading-snug">
                                        {activeMeeting.topic}
                                    </h2>
                                    {activeMeeting.agenda && (
                                        <p className="text-sm md:text-base text-slate-600 max-w-3xl">
                                            {activeMeeting.agenda}
                                        </p>
                                    )}
                                </div>

                                {/* Information Chips */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-y border-slate-100 py-5">
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Start Time</p>
                                        <p className="text-base font-bold text-slate-900">
                                            {new Date(activeMeeting.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration</p>
                                        <p className="text-base font-bold text-slate-900">
                                            {activeMeeting.duration || 60} Minutes
                                        </p>
                                    </div>
                                    <div className="space-y-1 col-span-2 sm:col-span-1">
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Meeting ID / Passcode</p>
                                        <p className="text-sm font-semibold text-slate-800 font-mono">
                                            {activeMeeting.id} <span className="text-slate-400">/</span> <span className="text-accent">{activeMeeting.password || 'None'}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-4 flex-wrap pt-2">
                                    <button
                                        onClick={() => startStreaming(activeMeeting)}
                                        disabled={joining}
                                        className="px-8 py-3.5 bg-accent hover:bg-accent/90 text-white font-bold text-sm rounded-xl shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-wait inline-flex items-center gap-2"
                                    >
                                        {joining ? (
                                            <>
                                                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                                </svg>
                                                Connecting...
                                            </>
                                        ) : (
                                            <>
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M5 3l14 9-14 9V3z"/>
                                                </svg>
                                                {t('joinClass') || 'Join Live Session'}
                                            </>
                                        )}
                                    </button>

                                    {activeMeeting.join_url && (
                                        <a
                                            href={activeMeeting.join_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm rounded-xl border border-slate-200/80 transition-all inline-flex items-center gap-2"
                                        >
                                            Open in Zoom App / Web ↗
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="live-reveal p-16 rounded-2xl border border-slate-200 bg-white text-center space-y-3 shadow-sm">
                            <div className="w-12 h-12 rounded-full bg-blue-50 text-accent flex items-center justify-center mx-auto">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">
                                {t('noClassesActive') || 'No classes currently active'}
                            </h3>
                            <p className="text-sm text-slate-500 max-w-md mx-auto">
                                Check back during scheduled session hours or view upcoming classes below.
                            </p>
                        </div>
                    )}

                    {/* All Scheduled Classes */}
                    {meetings.filter(m => m.id !== activeMeeting?.id).length > 0 && (
                        <div className="space-y-4 pt-4">
                            <h3 className="text-lg font-bold text-slate-900">
                                {t('allScheduledClasses') || 'Upcoming Scheduled Sessions'}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {meetings.filter(m => m.id !== activeMeeting?.id).map((m, i) => (
                                    <div key={m.id || i} className="live-reveal p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all space-y-4">
                                        <div className="space-y-1">
                                            <h4 className="text-lg font-bold text-slate-900 leading-snug">{m.topic}</h4>
                                            <p className="text-xs text-slate-500">
                                                Scheduled: <span className="font-semibold text-slate-700">{new Date(m.start_time).toLocaleString()}</span>
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                            <span className="text-xs font-mono text-slate-600">
                                                Passcode: <span className="font-bold text-accent">{m.password || 'None'}</span>
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => startStreaming(m)}
                                                    disabled={joining}
                                                    className="px-4 py-2 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-lg transition-all"
                                                >
                                                    {joining ? 'Connecting...' : 'Join'}
                                                </button>
                                                {m.join_url && (
                                                    <a
                                                        href={m.join_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-all"
                                                    >
                                                        Zoom ↗
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <style dangerouslySetInnerHTML={{
                __html: `
                #zmmtg-root { display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: 999999; background: #000; }
                .zoom-active #zmmtg-root { display: block !important; }
                .zoom-active body > *:not(#zmmtg-root) { display: none !important; }
            `}} />
        </div>
    )
}

export default DashboardLiveClasses
