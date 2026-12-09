import React, { useEffect, useLayoutEffect, useState, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import sanitizeDisplay from '../utils/textSanitize'
import CoursePlaylistPanel from '../components/dashboard/CoursePlaylistPanel';
import MobileExclusiveModal from '../components/dashboard/MobileExclusiveModal';
import LockedModal from '../components/dashboard/LockedModal';
import authorizedFetch from '../utils/apiClient';
import { useTracker } from '../components/ActivityTracker';
import CourseYouTubePlayer from '../components/dashboard/CourseYouTubePlayer';
import { API_BASE } from '../utils/apiBase';
import {
    buildYouTubeEmbedUrl,
    extractYouTubeVideoId,
    isYouTubeEmbedUrl,
    normalizeYouTubeEmbedUrl,
    resolveYouTubeEmbedSrc,
} from '../utils/youtubeEmbed';
import { getAdjacentPlayerLessons, getVideoPlatform } from '../utils/courseLessonOrder';

const courseCurriculum = [
    {
        _id: 'm1',
        title: 'Architectural Foundations',
        lessons: [
            { _id: 'l1', title: 'Spatial Geometry & Theory', type: 'video', progress: 100 },
            { _id: 'l2', title: 'Material Resistance Protocol', type: 'video', progress: 45 },
            { _id: 'l3', title: 'Structure Validation Quiz', type: 'quiz', progress: 0 },
        ]
    },
    {
        _id: 'm2',
        title: 'Advanced System Integration',
        lessons: [
            { _id: 'l4', title: 'Dynamic Loading States', type: 'video', progress: 0 },
            { _id: 'l5', title: 'Security Perimeter Setup', type: 'video', progress: 0 },
        ]
    }
];

import { useDispatch, useSelector } from 'react-redux';
import { fetchCourseDetail } from '../redux/slices/courseSlice';
import { fetchLessonsStatus, fetchCourseProgressSummary } from '../redux/slices/dripSlice';
import { normalizeLessonId } from '../utils/lessonStatusMerge';
import { getBrowserDeviceId } from '../utils/deviceId';

const DashboardCoursePlayer = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { currentCourse, detailLoading, error } = useSelector((state) => state.courses);
    const { user } = useSelector((state) => state.auth);
    const dripStatuses = useSelector((state) => state.drip?.statuses || {});
    const courseSummary = useSelector((state) => state.drip?.courseSummary);
    const dripLoading = useSelector((state) => state.drip?.loading);
    const dripError = useSelector((state) => state.drip?.error);
    const [activeAccordion, setActiveAccordion] = useState(null);
    const [selectedLesson, setSelectedLesson] = useState(null);
    const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
    const [lockedModalOpen, setLockedModalOpen] = useState(false);
    const [lockedModalMessage, setLockedModalMessage] = useState('');
    const [isObscured, setIsObscured] = useState(false);
    const [securityWarning, setSecurityWarning] = useState('');
    const [courseCertificate, setCourseCertificate] = useState(null);
    const [certLoading, setCertLoading] = useState(false);
    const [deviceAccess, setDeviceAccess] = useState('checking');
    const [deviceAccessError, setDeviceAccessError] = useState('');
    const [deviceCheckAttempt, setDeviceCheckAttempt] = useState(0);
    const containerRef = useRef(null);
    const videoColumnRef = useRef(null);
    const [playlistMaxHeight, setPlaylistMaxHeight] = useState(undefined);
    const { trackEvent } = useTracker();

    console.log('Current Course Data:', currentCourse);
    console.log('Selected Lesson:', selectedLesson);

    useEffect(() => {
        let cancelled = false;
        window.scrollTo(0, 0);

        const checkDevice = async () => {
            setDeviceAccess('checking');
            setDeviceAccessError('');
            try {
                const roles = [user?.role, ...(Array.isArray(user?.roles) ? user.roles : [user?.roles])];
                if (roles.some((role) => ['admin', 'super_admin', 'instructor'].includes(role))) {
                    if (!cancelled) {
                        setDeviceAccess('approved');
                        dispatch(fetchCourseDetail(id));
                    }
                    return;
                }

                const response = await authorizedFetch('/device-approval/request', {
                    method: 'POST',
                    body: JSON.stringify({ deviceId: getBrowserDeviceId(), platform: 'web' }),
                });
                const result = await response.json();
                if (!response.ok || !result?.success) {
                    throw new Error(result?.message || 'Could not verify this browser for course access.');
                }
                if (cancelled) return;

                const approval = result.data?.deviceApproval;
                if (approval?.status !== 'approved' || approval?.isActive !== true) {
                    navigate('/dashboard/device-approval', {
                        replace: true,
                        state: {
                            returnTo: location.pathname,
                            deviceStatus: approval?.status || 'pending',
                        },
                    });
                    return;
                }

                if (!cancelled) {
                    setDeviceAccess('approved');
                    dispatch(fetchCourseDetail(id));
                }
            } catch (requestError) {
                if (!cancelled) {
                    setDeviceAccess('error');
                    setDeviceAccessError(requestError.message || 'Could not verify this browser for course access.');
                }
            }
        };

        if (id) checkDevice();
        return () => { cancelled = true; };
    }, [id, dispatch, navigate, location.pathname, deviceCheckAttempt, user?.role, user?.roles]);

    const resolvedCourseId = currentCourse?._id || id;
    const isCourseCompleted = Boolean(
        courseSummary?.isCourseCompleted ||
        Math.round(courseSummary?.courseCompletionPercentage || 0) >= 100
    );

    useEffect(() => {
        let cancelled = false;
        const syncCourseCertificate = async () => {
            if (deviceAccess !== 'approved' || !isCourseCompleted || !resolvedCourseId || !user?._id) return;
            if (currentCourse?.certificateTemplate === 'false') return;
            setCertLoading(true);
            try {
                const listRes = await authorizedFetch(`/certificates?user_id=${user._id}&limit=100`);
                const listJson = await listRes.json().catch(() => ({}));
                const list = Array.isArray(listJson?.data)
                    ? listJson.data
                    : (listJson?.data?.certificates || listJson?.data?.data || []);
                const match = list.find(
                    (c) => String(c.course_id?._id || c.course_id) === String(resolvedCourseId)
                );
                if (match) {
                    if (!cancelled) setCourseCertificate(match);
                    return;
                }
                const createRes = await authorizedFetch('/certificates', {
                    method: 'POST',
                    body: JSON.stringify({ type: 'course', course_id: resolvedCourseId }),
                });
                const createJson = await createRes.json().catch(() => ({}));
                if (!cancelled && createRes.ok && createJson?.data) {
                    setCourseCertificate(createJson.data);
                }
            } catch {
                // Silent fallback; user can still view/claim on My Courses
            } finally {
                if (!cancelled) setCertLoading(false);
            }
        };
        syncCourseCertificate();
        return () => { cancelled = true; };
    }, [deviceAccess, isCourseCompleted, resolvedCourseId, user?._id, currentCourse?.certificateTemplate]);

    useLayoutEffect(() => {
        const el = videoColumnRef.current;
        if (!el) return;

        const updateHeight = () => {
            if (window.matchMedia('(min-width: 1024px)').matches) {
                setPlaylistMaxHeight(el.offsetHeight);
            } else {
                setPlaylistMaxHeight(undefined);
            }
        };

        updateHeight();
        const ro = new ResizeObserver(updateHeight);
        ro.observe(el);
        window.addEventListener('resize', updateHeight);

        return () => {
            ro.disconnect();
            window.removeEventListener('resize', updateHeight);
        };
    }, [currentCourse, detailLoading, selectedLesson]);

    const reportIncidentRef = useRef(null);
    // Updated on every render so the latest selectedLesson and currentCourse are always available
    reportIncidentRef.current = async (incidentType, extraDetails = {}) => {
        if (!currentCourse || !user) return;
        try {
            const videoId = selectedLesson?.videoLessons?.[0]?._id || selectedLesson?.videoLessons?.[0]?.id || selectedLesson?.videoLessonId || selectedLesson?.videoId || null;
            const body = JSON.stringify({
                type: incidentType,
                courseId: currentCourse._id || id,
                videoId: videoId || "unknown_video",
                lessonId: selectedLesson?._id || "unknown_lesson",
                details: {
                    userAgent: navigator.userAgent,
                    timestamp: new Date().toISOString(),
                    videoType: selectedLesson?.videoLessons?.[0]?.sourcePlatform || "unknown",
                    sessionId: "sess_" + Math.random().toString(36).substr(2, 9),
                    ...extraDetails
                }
            });
            await authorizedFetch('/security/incidents', { method: 'POST', body });
        } catch (e) {
            console.warn("Failed to report security incident:", e);
        }
    };

    // Anti-Piracy / Security Logic
    useEffect(() => {
        const preventDevTools = (e) => {
            if (
                e.key === 'F12' ||
                (e.ctrlKey && e.shiftKey && ['I', 'i', 'J', 'j', 'C', 'c'].includes(e.key)) ||
                (e.ctrlKey && ['U', 'u'].includes(e.key)) ||
                (e.metaKey && e.altKey && ['I', 'i', 'J', 'j', 'C', 'c'].includes(e.key)) // Mac specific
            ) {
                e.preventDefault();
                setSecurityWarning('Unauthorized action detected. Continued violations will result in account suspension.');
                if (reportIncidentRef.current) reportIncidentRef.current('DEV_TOOLS_OPEN_ATTEMPT', { key: e.key });
                return false;
            }
        };

        const preventRightClick = (e) => {
            e.preventDefault();
            setSecurityWarning('Unauthorized action detected. Inspecting or copying content is strictly prohibited.');
            if (reportIncidentRef.current) reportIncidentRef.current('RIGHT_CLICK_ATTEMPT');
            return false;
        };
        
        const preventCopyPaste = (e) => {
            e.preventDefault();
            setSecurityWarning('Unauthorized action detected. Copying course content is strictly prohibited.');
            return false;
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                setIsObscured(true);
                if (reportIncidentRef.current) reportIncidentRef.current('SCREEN_OBSCURED', { reason: 'visibility_hidden' });
            } else {
                setIsObscured(false);
            }
        };

        const handleBlur = () => {
            setTimeout(() => {
                if (document.activeElement?.tagName === 'IFRAME') {
                    // User clicked inside the video player iframe; do not obscure
                    return;
                }
                setIsObscured(true);
                if (reportIncidentRef.current) reportIncidentRef.current('SCREEN_OBSCURED', { reason: 'window_blur' });
            }, 50);
        };
        const handleFocus = () => setIsObscured(false);

        // Add event listeners
        window.addEventListener('keydown', preventDevTools);
        document.addEventListener('contextmenu', preventRightClick);
        document.addEventListener('copy', preventCopyPaste);
        document.addEventListener('cut', preventCopyPaste);
        document.addEventListener('paste', preventCopyPaste);
        document.addEventListener('dragstart', preventCopyPaste);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);
        window.addEventListener('focus', handleFocus);

        return () => {
            // Cleanup
            window.removeEventListener('keydown', preventDevTools);
            document.removeEventListener('contextmenu', preventRightClick);
            document.removeEventListener('copy', preventCopyPaste);
            document.removeEventListener('cut', preventCopyPaste);
            document.removeEventListener('paste', preventCopyPaste);
            document.removeEventListener('dragstart', preventCopyPaste);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
        };
    }, []);

    useEffect(() => {
        if (currentCourse && !detailLoading) {
            const ctx = gsap.context(() => {
                gsap.fromTo('.player-reveal',
                    { y: 20, opacity: 0 },
                    { 
                        y: 0, 
                        opacity: 1, 
                        duration: 0.8, 
                        stagger: 0.1, 
                        ease: 'power3.out' 
                    }
                );
            }, containerRef);
            return () => ctx.revert();
        }
    }, [currentCourse, detailLoading]);

    // Automatically select first lesson if none selected
    useEffect(() => {
        if (currentCourse && !selectedLesson && !detailLoading) {
            const firstModule = currentCourse.modules?.[0];
            const firstLesson = firstModule?.lessons?.[0];
            if (firstLesson) {
                setSelectedLesson(firstLesson);
                setActiveAccordion(firstModule._id || 0);
            }
        }
    }, [currentCourse, detailLoading, selectedLesson]);

    // Keep the active lesson's module expanded in the playlist sidebar
    useEffect(() => {
        if (!selectedLesson || !currentCourse?.modules) return;
        const selId = selectedLesson._id || selectedLesson.id;
        const moduleIndex = currentCourse.modules.findIndex((m) =>
            (m.lessons || []).some((l) => (l._id || l.id) === selId)
        );
        if (moduleIndex < 0) return;
        const mod = currentCourse.modules[moduleIndex];
        setActiveAccordion(mod._id ?? moduleIndex);
    }, [selectedLesson?._id, selectedLesson?.id, currentCourse?.modules]);

    useEffect(() => {
        if (deviceAccess === 'approved' && id && user) {
            dispatch(fetchCourseProgressSummary(id));
        }
    }, [deviceAccess, id, user, dispatch]);

    const lessonUnlockKey = useMemo(() => {
        if (!currentCourse?.modules?.length) return '';
        return currentCourse.modules
            .flatMap((m) => (m.lessons || []).map((l) => normalizeLessonId(l._id || l.id)))
            .filter(Boolean)
            .join(',');
    }, [currentCourse?.modules]);

    useEffect(() => {
        if (deviceAccess !== 'approved' || !lessonUnlockKey || !currentCourse || !user) return;

        const lessons = [];
        (currentCourse.modules || []).forEach((m) => {
            (m.lessons || []).forEach((l) => {
                lessons.push({ ...(l || {}), courseId: currentCourse._id || id });
            });
        });

        if (lessons.length > 0) {
            dispatch(
                fetchLessonsStatus({
                    userId: user._id || user.id || user?.userId,
                    lessons,
                })
            );
        }
    }, [deviceAccess, lessonUnlockKey, currentCourse, user, id, dispatch]);


    const refreshStatuses = () => {
        if (deviceAccess !== 'approved' || !currentCourse || !user) return;
        const lessons = [];
        (currentCourse.modules || []).forEach((m) => {
            (m.lessons || []).forEach((l) => lessons.push({ ...(l || {}), courseId: currentCourse._id || id }));
        });
        if (lessons.length > 0) dispatch(fetchLessonsStatus({ userId: user._id || user.id || user?.userId, lessons }));
    };

    const handleLessonPlay = async (lesson) => {
        // If lesson is a quiz, navigate to the quiz flow instead of video player
        const lid = normalizeLessonId(lesson._id || lesson.id);
        const lessonStatus = dripStatuses[lid];
        if (lessonStatus && lessonStatus.unlocked === false) {
            setLockedModalMessage('This lesson is currently locked. Complete prerequisites to unlock it.');
            setLockedModalOpen(true);
            return;
        }
        // Check if OTP needs refresh (TTL is usually 300s / 5m)
        const video = lesson.videoLessons?.[0];
        const isVdoCipher = video?.sourcePlatform === 'videocypher';
        
        if (isVdoCipher && video.vdoCipherPlayback) {
            const fetchedAt = new Date(video.vdoCipherPlayback.fetchedAt).getTime();
            const now = new Date().getTime();
            const ageInSeconds = (now - fetchedAt) / 1000;
            
            // If OTP is older than 4 minutes (240s), refresh the whole course detail to get new tokens
            if (ageInSeconds > 240) {
                await dispatch(fetchCourseDetail(id));
                // After refresh, the lesson object in 'currentCourse' will have new tokens
                // We need to find the updated lesson object
                return; // The useEffect or a subsequent click will handle it, or we can find it now
            }
        }

        // Mobile-only lessons are allowed in the web course player.
        // if (lesson.ismobileOnly) {
        //     setIsMobileModalOpen(true);
        // } else {
        trackEvent('play_lesson', {
            lessonId: lesson._id || lesson.id,
            title: lesson.title,
            type: lesson.type || 'video',
            courseId: currentCourse?._id || id,
        });

            // notify server about last played video (include tokens)
            try {
                const videoId = lesson.videoLessons?.[0]?._id || lesson.videoLessons?.[0]?.id || lesson.videoLessonId || lesson.videoId || null;
                if (videoId) {
                    const body = JSON.stringify({ courseId: currentCourse._id || id, videoLessonId: videoId });
                    const r = await authorizedFetch('/course-completion/update-last-video', { method: 'POST', body });
                    if (r.status === 401) {
                        console.warn('update-last-video returned 401');
                    }
                } else {
                    console.warn('update-last-video skipped: no video id available for lesson', lesson._id || lesson.id);
                }
            } catch (e) {
                console.warn('update-last-video error', e);
            }

            if (lesson?.type === 'assignment') {
            navigate(`/dashboard/assignment/${id}/${lesson._id || lesson.id}`);
            return;
        }

        if (lesson?.type === 'text') {
            navigate(`/dashboard/reading/${id}/${lesson._id || lesson.id}`);
            return;
        }

        if (lesson?.type === 'quiz') {
            navigate(`/dashboard/quiz/${id}/${lesson._id || lesson.id}`);
            return;
        }

        setSelectedLesson(lesson);
        if (window.matchMedia('(max-width: 1023px)').matches) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        // }
    };

    const getVideoSrc = (lesson) => {
        if (!lesson) return '';
        
        // Handle case where videoLessons is an array
        if (Array.isArray(lesson.videoLessons) && lesson.videoLessons.length > 0) {
            const video = lesson.videoLessons[0];
            if (video.sourcePlatform === 'videocypher' && video.vdoCipherPlayback) {
                return `https://player.vdocipher.com/v2/?otp=${video.vdoCipherPlayback.otp}&playbackInfo=${video.vdoCipherPlayback.playbackInfo}`;
            }
            const youtubeUrl = [video.embedUrl, video.originalUrl, video.youtubeUrl, video.videoUrl, video.secureUrl]
                .map((value) => resolveYouTubeEmbedSrc(value))
                .find(Boolean);
            if (youtubeUrl) return youtubeUrl;
            if (video.sourcePlatform === 'youtube' && video.videoId) {
                const built = buildYouTubeEmbedUrl(video.videoId);
                if (built) return built;
            }
            if (video.embedUrl) {
                if (isYouTubeEmbedUrl(video.embedUrl)) return normalizeYouTubeEmbedUrl(video.embedUrl);
                return video.embedUrl;
            }
            if (video.sourcePlatform !== 'youtube') {
                return video.videoUrl || video.secureUrl || '';
            }
        }
        
        // Handle legacy schema
        if (lesson.video && lesson.video.url) {
            const youtubeEmbedUrl = resolveYouTubeEmbedSrc(
                lesson.video.embedUrl || lesson.video.originalUrl || lesson.video.url
            );
            if (youtubeEmbedUrl) return youtubeEmbedUrl;
            const legacyUrl = lesson.video.url;
            if (isYouTubeEmbedUrl(legacyUrl)) return normalizeYouTubeEmbedUrl(legacyUrl);
            return legacyUrl;
        }
        
        return '';
    };

    const videoSrc = getVideoSrc(selectedLesson);
    const videoPlatform = getVideoPlatform(selectedLesson, videoSrc);
    const youtubeVideoId =
        videoPlatform === 'youtube'
            ? extractYouTubeVideoId(
                  selectedLesson?.videoLessons?.[0]?.videoId ||
                      selectedLesson?.videoLessons?.[0]?.youtubeUrl ||
                      selectedLesson?.videoLessons?.[0]?.embedUrl ||
                      videoSrc
              )
            : '';
    const { prev: prevPlayerLesson, next: nextPlayerLesson } = getAdjacentPlayerLessons(
        currentCourse?.modules,
        selectedLesson
    );

    const videoDurationFallback = Number(
        selectedLesson?.videoLessons?.[0]?.duration ??
            selectedLesson?.videoLessons?.[0]?.videoDuration ??
            selectedLesson?.duration ??
            0
    ) || 0;

    if (deviceAccess === 'checking') {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
                <div className="h-12 w-12 animate-spin rounded-full border-2 border-sky-100 border-t-sky-500" />
                <p className="text-sm font-medium text-slate-500">Checking browser approval...</p>
            </div>
        );
    }

    if (deviceAccess === 'error') {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-5 px-6 text-center">
                <p role="alert" className="max-w-lg text-sm text-red-700">{deviceAccessError}</p>
                <button
                    type="button"
                    onClick={() => setDeviceCheckAttempt((attempt) => attempt + 1)}
                    className="rounded-full bg-sky-500 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white"
                >
                    Retry
                </button>
                <Link to="/dashboard/my-courses" className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Back to my courses
                </Link>
            </div>
        );
    }

    if (detailLoading) {
        return (
            <div className="min-h-screen bg-dark flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-dark flex flex-col items-center justify-center p-8 space-y-6">
                <div className="bg-red-500/10 border border-red-500/20 p-12 text-center space-y-4 max-w-xl">
                    <p className="font-jetbrains text-[10px] text-red-500 uppercase tracking-[0.4em] font-black italic">Decryption Error</p>
                    <p className="font-newsreader italic text-2xl text-red-500/80">{error}</p>
                    <button 
                        onClick={() => dispatch(fetchCourseDetail(id))}
                        className="px-12 py-4 bg-red-500/20 text-red-500 font-jetbrains text-[10px] uppercase tracking-widest hover:bg-red-500/30 transition-all"
                    >
                        Re-establish Protocol
                    </button>
                </div>
            </div>
        );
    }

    if (!currentCourse) return null;

    return (
        <div ref={containerRef} className="min-h-screen bg-[#F3F6FB] text-[#344054] selection:bg-accent/40 relative pb-20">
            <DashboardHeader />
            
            <main className="pt-28 pb-12 px-3 sm:px-5 lg:px-8 xl:px-10 max-w-[1920px] mx-auto w-full">
                <div className="space-y-6 lg:space-y-8">
                    {/* Header Section */}
                    <div className="space-y-3 player-reveal opacity-0 max-w-screen-2xl">
                        <Link to="/dashboard/my-courses" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-accent transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6"/></svg>
                            Back to My Courses
                        </Link>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                                    {sanitizeDisplay(currentCourse.title)}
                                </h1>
                                <div className="flex items-center gap-3 pt-1">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-pulse" />
                                        {selectedLesson ? `Playing: ${selectedLesson.title}` : 'Select a lesson to begin'}
                                    </span>
                                    <span className="text-xs text-slate-500 font-medium">
                                        {currentCourse.modules?.length || 0} Modules Curated
                                    </span>
                                </div>
                            </div>

                            {isCourseCompleted && currentCourse?.certificateTemplate !== 'false' && (
                                <div className="flex flex-wrap items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5">
                                    <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                                        <span>100% Completed</span>
                                    </span>
                                    {courseCertificate?._id ? (
                                        <>
                                            <a
                                                href={`${API_BASE}/certificates/${courseCertificate._id}/view`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                                            >
                                                View Certificate
                                            </a>
                                            <a
                                                href={`${API_BASE}/certificates/${courseCertificate._id}/pdf`}
                                                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold transition-colors"
                                            >
                                                Download PDF
                                            </a>
                                        </>
                                    ) : certLoading ? (
                                        <span className="text-xs text-emerald-700 font-medium">Preparing certificate...</span>
                                    ) : null}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="player-reveal opacity-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_clamp(400px,34vw,520px)] gap-4 lg:gap-5 xl:gap-6 items-start w-full">
                    {/* Video Player Area */}
                    <div className="w-full min-w-0 relative group">
                        {selectedLesson ? (
                            <div className="w-full relative flex items-center justify-center overflow-hidden">
                                {selectedLesson.type === 'video' || selectedLesson.type === 'video-lesson' || (selectedLesson.videoLessons?.length > 0) ? (
                                    videoSrc ? (
                                        <div className="relative w-full">
                                            <CourseYouTubePlayer
                                                ref={videoColumnRef}
                                                src={videoSrc}
                                                platform={videoPlatform}
                                                youtubeVideoId={youtubeVideoId}
                                                title={sanitizeDisplay(selectedLesson.title)}
                                                courseId={currentCourse._id || id}
                                                lessonId={selectedLesson._id || selectedLesson.id}
                                                progressVideoType={
                                                    videoPlatform === 'youtube' ? 'youtube' : 'vdocipher'
                                                }
                                                durationFallback={videoDurationFallback}
                                                isObscured={isObscured}
                                                hasPrev={!!prevPlayerLesson}
                                                hasNext={!!nextPlayerLesson}
                                                onPrevLesson={() =>
                                                    prevPlayerLesson && handleLessonPlay(prevPlayerLesson)
                                                }
                                                onNextLesson={() =>
                                                    nextPlayerLesson && handleLessonPlay(nextPlayerLesson)
                                                }
                                                onIframeError={() => {
                                                    if (reportIncidentRef.current) {
                                                        reportIncidentRef.current('VDOCIPHER_PLAYER_ERROR', {
                                                            error: 'Failed to initialize video player',
                                                        });
                                                    }
                                                }}
                                            />
                                            {isObscured && (
                                                <div className="absolute inset-0 bg-black z-[100] flex flex-col items-center justify-center pointer-events-none rounded-2xl">
                                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-white/20 mb-4">
                                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M8 11h8"/><path d="M12 15V7"/>
                                                    </svg>
                                                    <p className="text-xs font-semibold text-white/50 tracking-wider">Content Protected</p>
                                                </div>
                                            )}
                                            {user?.email && (
                                                <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-50 rounded-2xl">
                                                    <div className="absolute animate-float-slow opacity-[0.03] md:opacity-[0.05] whitespace-nowrap">
                                                        <p className="font-mono text-[10px] md:text-xs text-white uppercase font-bold">
                                                            {user.email} • {user.email} • {user.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div ref={videoColumnRef} className="aspect-video w-full rounded-2xl border border-slate-200 bg-slate-950 flex items-center justify-center">
                                        <div className="text-center space-y-3 z-10 relative p-6">
                                            <div className="w-14 h-14 bg-red-500/10 text-red-500 border border-red-500/20 rounded-full flex items-center justify-center mx-auto">
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                                            </div>
                                            <p className="text-sm font-semibold text-red-400">Media Source Not Found</p>
                                        </div>
                                        </div>
                                    )
                                ) : (
                                    <div ref={videoColumnRef} className="aspect-video w-full rounded-2xl border border-slate-200 bg-slate-950 flex items-center justify-center">
                                    <div className="text-center space-y-3 z-10 relative p-6">
                                        <div className="w-14 h-14 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full flex items-center justify-center mx-auto">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zM12 6v6l4 2"/></svg>
                                        </div>
                                        <p className="text-sm font-semibold text-slate-300">Interactive Content Active</p>
                                    </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div ref={videoColumnRef} className="relative w-full aspect-video bg-slate-950 rounded-2xl border border-slate-200 overflow-hidden flex items-center justify-center group shadow-xl">
                                <img 
                                    src={(() => {
                                        const thumb = currentCourse.thumbnail;
                                        if (!thumb) return '/news_placeholder.png';
                                        if (thumb.startsWith('http')) return thumb;
                                        const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
                                        const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                                        return `${baseUrl}${thumb.startsWith('/') ? '' : '/'}${thumb}`;
                                    })()} 
                                    alt={sanitizeDisplay(currentCourse.title)}
                                    className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-700"
                                />
                                <div 
                                    className={`text-center space-y-4 z-10 ${!currentCourse.demoVideo ? 'cursor-pointer absolute inset-0 flex flex-col items-center justify-center' : ''}`}
                                    onClick={() => {
                                        if (currentCourse.modules?.[0]?.lessons?.[0]) {
                                            handleLessonPlay(currentCourse.modules[0].lessons[0]);
                                        }
                                    }}
                                >
                                    {currentCourse.demoVideo && (
                                        <>
                                            <div className="w-16 h-16 bg-accent text-white rounded-full flex items-center justify-center mx-auto hover:scale-105 transition-all shadow-lg cursor-pointer group/start">
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3l14 9-14 9V3z"/></svg>
                                            </div>
                                            <p className="text-sm text-white font-bold tracking-wide">Start Learning: {sanitizeDisplay(currentCourse.title)}</p>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <CoursePlaylistPanel
                        modules={currentCourse.modules}
                        activeAccordion={activeAccordion}
                        setActiveAccordion={setActiveAccordion}
                        selectedLesson={selectedLesson}
                        dripStatuses={dripStatuses}
                        courseSummary={courseSummary}
                        onLessonSelect={handleLessonPlay}
                        sanitizeDisplay={sanitizeDisplay}
                        maxHeight={playlistMaxHeight}
                    />
                    </div>
                </div>
            </main>

            {/* Modals */}
            <MobileExclusiveModal 
                isOpen={isMobileModalOpen} 
                onClose={() => setIsMobileModalOpen(false)} 
            />
            <LockedModal isOpen={lockedModalOpen} onClose={() => setLockedModalOpen(false)} message={lockedModalMessage} />

            {/* SECURITY WARNING MODAL */}
            {securityWarning && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-md px-4">
                    <div className="bg-dark border border-red-500/30 p-8 md:p-12 max-w-lg w-full relative overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.2)] group">
                        {/* Decorative background */}
                        <div className="absolute top-0 left-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2" />
                        
                        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/30 relative">
                                <div className="absolute inset-0 rounded-full border border-red-500 animate-ping opacity-20" />
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-red-500 stroke-red-500">
                                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    <line x1="12" y1="9" x2="12" y2="13" strokeWidth="2.5" strokeLinecap="round" />
                                    <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2.5" strokeLinecap="round" />
                                </svg>
                            </div>

                            <div className="space-y-2">
                                <p className="font-jetbrains text-[10px] text-red-500 uppercase tracking-[0.4em] font-black">Security Violation</p>
                                <h3 className="font-newsreader italic text-3xl md:text-4xl text-normal tracking-tight">Warning Issued.</h3>
                                <p className="font-jetbrains text-[11px] text-normal/70 uppercase tracking-widest mt-4 leading-relaxed">
                                    {securityWarning}
                                </p>
                            </div>

                            <button 
                                onClick={() => setSecurityWarning('')}
                                className="mt-4 w-full bg-red-500/20 text-red-500 py-5 font-jetbrains text-xs font-black uppercase tracking-[0.4em] hover:bg-red-500/30 transition-all duration-300 border border-red-500/30"
                            >
                                Acknowledge
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardCoursePlayer;
