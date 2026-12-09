import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchCourseDetail } from '../redux/slices/courseSlice'
import sanitizeDisplay from '../utils/textSanitize'
import authorizedFetch from '../utils/apiClient'
import DashboardHeader from '../components/dashboard/DashboardHeader'

const DashboardQuiz = () => {
    const params = useParams()
    const courseId = params.courseId || null
    const id = params.id || params.courseId // If only one ID, it's the lesson ID
    
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { currentCourse, detailLoading, courses: allCourses } = useSelector((state) => state.courses)

    // Quiz State
    const [isStarted, setIsStarted] = useState(false)
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [selections, setSelections] = useState({}) // { questionId: optionLabel }
    const [flagged, setFlagged] = useState({}) // { questionId: boolean }
    const [visited, setVisited] = useState({}) // { questionId: boolean }
    const [timeLeft, setTimeLeft] = useState(null)
    const [isFinished, setIsFinished] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [submitResult, setSubmitResult] = useState(null)
    const [submitError, setSubmitError] = useState(null)

    // Fetch data if missing
    useEffect(() => {
        if (courseId) {
            if (!currentCourse || String(currentCourse._id) !== String(courseId)) {
                dispatch(fetchCourseDetail(courseId))
            }
        } else if (id && !currentCourse) {
            const foundCourse = allCourses?.find(c => 
                c.modules?.some(m => m.lessons?.some(l => (l._id || l.id) === id))
            )
            if (foundCourse) {
                dispatch(fetchCourseDetail(foundCourse._id))
            }
        }
    }, [courseId, id, dispatch, currentCourse, allCourses])

    // Find the quiz in the course data
    let quiz = null
    if (currentCourse) {
        for (const m of currentCourse.modules || []) {
            for (const l of m.lessons || []) {
                const lid = l._id || l.id
                if (String(lid) === String(id) && l.quiz) {
                    quiz = l.quiz
                    break
                }
            }
            if (quiz) break
        }
    }

    // Flatten questions for easier navigation
    const allQuestions = React.useMemo(() => {
        if (!quiz) return []
        const flat = []
        quiz.sections?.forEach((section, sIndex) => {
            section.questions?.forEach((q, qIndex) => {
                flat.push({
                    ...q,
                    sectionTitle: section.sectionTitle,
                    sectionIndex: sIndex,
                    originalIndex: qIndex,
                    id: `${sIndex}-${qIndex}`
                })
            })
        })
        return flat
    }, [quiz])

    // Timer Logic
    useEffect(() => {
        if (isStarted && timeLeft > 0 && !isFinished) {
            const timer = setInterval(() => {
                setTimeLeft(prev => prev - 1)
            }, 1000)
            return () => clearInterval(timer)
        } else if (timeLeft === 0 && !isFinished) {
            handleAutoSubmit()
        }
    }, [isStarted, timeLeft, isFinished])

    const startQuiz = () => {
        if (quiz?.timeLimit) {
            setTimeLeft(quiz.timeLimit * 60)
        }
        setIsStarted(true)
        setVisited({ '0-0': true })
    }

    const formatTime = (seconds) => {
        if (seconds === null || seconds === undefined) return '00:00'
        const h = Math.floor(seconds / 3600)
        const m = Math.floor((seconds % 3600) / 60)
        const s = seconds % 60
        if (h > 0) {
            return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
        }
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    }

    const handleOptionSelect = (qId, label) => {
        setSelections(prev => ({ ...prev, [qId]: label }))
    }

    const toggleFlag = (qId) => {
        setFlagged(prev => ({ ...prev, [qId]: !prev[qId] }))
    }

    const navigateQuestion = (index) => {
        if (index >= 0 && index < allQuestions.length) {
            setCurrentQuestionIndex(index)
            setVisited(prev => ({ ...prev, [allQuestions[index].id]: true }))
        }
    }

    const handleAutoSubmit = () => {
        handleSubmit()
    }

    const handleSubmit = async () => {
        if (!quiz) return
        
        const answers = allQuestions.map(q => ({
            question: q.question,
            selectedOption: selections[q.id] || null
        }))

        setSubmitting(true)
        setSubmitError(null)
        try {
            const res = await authorizedFetch(`/quiz/${quiz._id}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ answers })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data?.message || 'Submission failed')
            setSubmitResult(data)
            setIsFinished(true)
        } catch (e) {
            setSubmitError(e.message || String(e))
        } finally {
            setSubmitting(false)
        }
    }

    if (detailLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-3 border-accent/20 border-t-accent rounded-full animate-spin" />
                <p className="text-sm font-semibold text-slate-600">Loading Quiz...</p>
            </div>
        )
    }

    if (!quiz) {
        return (
            <div className="min-h-screen bg-[#F3F6FB] text-[#344054] flex items-center justify-center p-8">
                <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-6 shadow-sm">
                    <div className="w-16 h-16 bg-blue-50 border border-blue-200/80 rounded-2xl flex items-center justify-center mx-auto text-accent">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold text-slate-900">Quiz Not Found</h2>
                        <p className="text-sm text-slate-600">The requested quiz could not be located or has expired.</p>
                    </div>
                    <Link to="/dashboard/my-courses" className="inline-block px-6 py-3 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-xl shadow-sm transition-all">
                        Back to My Courses
                    </Link>
                </div>
            </div>
        )
    }

    // --- RENDER: Results Screen ---
    if (isFinished) {
        const isPassed = (submitResult?.data?.score || 0) >= quiz.passMark
        return (
            <div className="min-h-screen bg-[#F3F6FB] text-[#344054]">
                <DashboardHeader />
                <main className="pt-28 pb-16 px-4 md:px-8 max-w-4xl mx-auto">
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-8 md:p-12 shadow-sm text-center space-y-8">
                        <div className="space-y-3">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-xs font-bold uppercase tracking-wider">
                                <span>Assessment Results</span>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                                Quiz Completed
                            </h1>
                            <p className="text-sm text-slate-600">
                                Here is a summary of your performance for {sanitizeDisplay(quiz.quizTitle)}
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-6 bg-slate-50 rounded-xl border border-slate-200/60 space-y-1">
                                <p className="text-xs text-slate-500 uppercase font-semibold">Your Score</p>
                                <p className="text-4xl font-extrabold text-accent">{submitResult?.data?.score || 0}%</p>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-xl border border-slate-200/60 space-y-1">
                                <p className="text-xs text-slate-500 uppercase font-semibold">Status</p>
                                <p className={`text-3xl font-extrabold ${isPassed ? 'text-emerald-600' : 'text-rose-600'}`}>
                                    {isPassed ? 'PASSED' : 'FAILED'}
                                </p>
                            </div>
                            <div className="p-6 bg-slate-50 rounded-xl border border-slate-200/60 space-y-1">
                                <p className="text-xs text-slate-500 uppercase font-semibold">Passing Requirement</p>
                                <p className="text-3xl font-extrabold text-slate-700">{quiz.passMark}%</p>
                            </div>
                        </div>

                        <div className="pt-4 flex justify-center gap-4">
                            <Link 
                                to={courseId ? `/dashboard/course/${courseId}` : '/dashboard/my-courses'} 
                                className="px-8 py-3.5 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                            >
                                Return to Course
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    // --- RENDER: Start / Intro Screen ---
    if (!isStarted) {
        return (
            <div className="min-h-screen bg-[#F3F6FB] text-[#344054]">
                <DashboardHeader />
                <main className="pt-28 pb-16 px-4 md:px-8 max-w-4xl mx-auto space-y-8">
                    {/* Breadcrumb / Back */}
                    <div>
                        <Link 
                            to={courseId ? `/dashboard/course/${courseId}` : '/dashboard/my-courses'} 
                            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-accent transition-colors"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6"/></svg>
                            Back to Course
                        </Link>
                    </div>

                    {/* Header Card */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-xs font-bold uppercase tracking-wider">
                            <span>Knowledge Check</span>
                        </div>
                        <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                            {sanitizeDisplay(quiz.quizTitle)}
                        </h1>
                        {quiz.quizDescription && (
                            <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-2xl">
                                {sanitizeDisplay(quiz.quizDescription)}
                            </p>
                        )}
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Total Questions', value: allQuestions.length, icon: 'target' },
                            { label: 'Time Limit', value: `${quiz.timeLimit} mins`, icon: 'clock' },
                            { label: 'Total Marks', value: quiz.totalMarks, icon: 'award' },
                            { label: 'Passing Score', value: `${quiz.passMark}%`, icon: 'check-circle' }
                        ].map((stat, i) => (
                            <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2 shadow-sm">
                                <div className="p-2 w-9 h-9 rounded-xl bg-blue-50 text-accent flex items-center justify-center">
                                    {stat.icon === 'target' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>}
                                    {stat.icon === 'clock' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
                                    {stat.icon === 'award' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 15l-2 5L9 9l11 4-5 2zm0 0l2 5 3-11-11 4 5 2z"/><circle cx="12" cy="12" r="10"/></svg>}
                                    {stat.icon === 'check-circle' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>}
                                </div>
                                <div>
                                    <p className="text-2xl font-extrabold text-slate-900">{stat.value}</p>
                                    <p className="text-xs text-slate-500 font-semibold">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Instructions */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 space-y-4 shadow-sm">
                        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                            <svg className="text-accent" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                            Instructions & Rules
                        </h3>
                        <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5 leading-relaxed">
                            <li>Read each question carefully before selecting your choice.</li>
                            <li>You can move between questions using the question palette or the Next/Previous buttons.</li>
                            <li>Use the flag feature to mark questions you wish to review later.</li>
                            <li>Submit your quiz before the timer expires. Unanswered questions will receive 0 marks.</li>
                            <li>Once submitted, your answers are final and cannot be modified.</li>
                        </ul>
                    </div>

                    {/* Start Button */}
                    <div className="flex justify-center pt-4">
                        <button 
                            onClick={startQuiz}
                            className="px-10 py-4 bg-accent hover:bg-accent/90 text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-sm transition-all hover:scale-105 active:scale-95"
                        >
                            Start Assessment
                        </button>
                    </div>
                </main>
            </div>
        )
    }

    // --- RENDER: Active Quiz Screen ---
    const currentQ = allQuestions[currentQuestionIndex]

    return (
        <div className="min-h-screen bg-[#F3F6FB] text-[#344054] flex flex-col">
            <DashboardHeader />
            
            <div className="flex-1 max-w-7xl w-full mx-auto pt-24 pb-16 px-4 md:px-8 flex flex-col lg:flex-row gap-8">
                {/* Question Palette Sidebar */}
                <aside className="w-full lg:w-72 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6 shrink-0 h-fit">
                    {/* Timer */}
                    <div className="p-4 bg-blue-50 border border-blue-200/80 rounded-xl text-center space-y-1">
                        <p className="text-xs text-accent uppercase font-bold tracking-wider">Time Remaining</p>
                        <p className="text-3xl font-extrabold text-slate-900">{formatTime(timeLeft)}</p>
                    </div>

                    {/* Status Legend */}
                    <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">Legend</p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center gap-2 text-slate-600 font-medium">
                                <span className="w-3.5 h-3.5 rounded bg-accent" />
                                <span>Current</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600 font-medium">
                                <span className="w-3.5 h-3.5 rounded bg-emerald-500" />
                                <span>Answered</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600 font-medium">
                                <span className="w-3.5 h-3.5 rounded bg-amber-500" />
                                <span>Flagged</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600 font-medium">
                                <span className="w-3.5 h-3.5 rounded bg-slate-200" />
                                <span>Unanswered</span>
                            </div>
                        </div>
                    </div>

                    {/* Question Numbers Grid */}
                    <div className="space-y-4">
                        {quiz.sections?.map((section, si) => (
                            <div key={si} className="space-y-2">
                                <p className="text-xs font-bold text-slate-700 truncate">{section.sectionTitle}</p>
                                <div className="grid grid-cols-5 gap-1.5">
                                    {allQuestions.filter(q => q.sectionIndex === si).map((q) => {
                                        const idx = allQuestions.findIndex(fq => fq.id === q.id)
                                        const isCurrent = idx === currentQuestionIndex
                                        const isAnswered = Boolean(selections[q.id])
                                        const isFlagged = Boolean(flagged[q.id])

                                        let btnColor = "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        if (isAnswered) btnColor = "bg-emerald-600 text-white"
                                        if (isFlagged) btnColor = "bg-amber-500 text-white"
                                        if (isCurrent) btnColor = "bg-accent text-white font-bold ring-2 ring-accent/30"

                                        return (
                                            <button 
                                                key={q.id}
                                                onClick={() => navigateQuestion(idx)}
                                                className={`h-9 rounded-lg text-xs font-semibold transition-all flex items-center justify-center ${btnColor}`}
                                            >
                                                {idx + 1}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Quick Submit */}
                    <div className="pt-2">
                        <button 
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all disabled:opacity-50"
                        >
                            {submitting ? 'Submitting...' : 'Submit Assessment'}
                        </button>
                    </div>
                </aside>

                {/* Main Active Question Area */}
                <main className="flex-1 bg-white rounded-2xl border border-slate-200/80 p-6 md:p-10 shadow-sm flex flex-col justify-between">
                    <div className="space-y-6">
                        {/* Question Top Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                            <div>
                                <span className="text-xs font-bold text-accent uppercase tracking-wider">
                                    Question {currentQuestionIndex + 1} of {allQuestions.length}
                                </span>
                                <p className="text-xs font-medium text-slate-500 mt-0.5">
                                    {sanitizeDisplay(currentQ.sectionTitle)}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => toggleFlag(currentQ.id)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                                        flagged[currentQ.id] 
                                        ? 'bg-amber-500 text-white border-amber-500' 
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-amber-400'
                                    }`}
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
                                    <span>{flagged[currentQ.id] ? 'Flagged' : 'Flag Question'}</span>
                                </button>
                            </div>
                        </div>

                        {/* Question Title */}
                        <div className="space-y-3">
                            <h2 className="text-xl md:text-2xl font-bold text-slate-900 leading-snug">
                                {sanitizeDisplay(currentQ.question)}
                            </h2>
                        </div>

                        {/* Options List */}
                        <div className="space-y-3 pt-2">
                            {currentQ.options?.map((opt, i) => {
                                const isSelected = selections[currentQ.id] === opt.label
                                return (
                                    <button 
                                        key={i}
                                        onClick={() => handleOptionSelect(currentQ.id, opt.label)}
                                        className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                                            isSelected 
                                            ? 'bg-blue-50/70 border-accent text-slate-900 font-semibold shadow-sm' 
                                            : 'bg-white border-slate-200/80 hover:border-slate-300 text-slate-700'
                                        }`}
                                    >
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                            isSelected ? 'border-accent bg-accent' : 'border-slate-300'
                                        }`}>
                                            {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                                        </div>
                                        <span className="text-sm leading-relaxed">
                                            <span className="font-bold text-slate-400 mr-2">{opt.label}.</span> 
                                            {sanitizeDisplay(opt.text)}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Bottom Nav Actions */}
                    <div className="pt-8 mt-8 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                        <button 
                            onClick={() => navigateQuestion(currentQuestionIndex - 1)}
                            disabled={currentQuestionIndex === 0}
                            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all disabled:opacity-0"
                        >
                            ← Previous Question
                        </button>

                        <div className="flex items-center gap-3">
                            {currentQuestionIndex === allQuestions.length - 1 ? (
                                <button 
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="px-8 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all disabled:opacity-50"
                                >
                                    {submitting ? 'Submitting...' : 'Complete & Submit'}
                                </button>
                            ) : (
                                <button 
                                    onClick={() => navigateQuestion(currentQuestionIndex + 1)}
                                    className="px-8 py-2.5 bg-accent hover:bg-accent/90 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all"
                                >
                                    Next Question →
                                </button>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}

export default DashboardQuiz
