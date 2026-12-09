import React, { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import CourseCard from '../components/CourseCard'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { useDispatch, useSelector } from 'react-redux'
import { fetchPersonalityResults } from '../redux/slices/personalitySlice'
import { useLanguage } from '../context/LanguageContext'

const resultData = {
  type: 'ENFP',
  name: 'Campaigner',
  shortIntro: 'Enthusiastic, creative, and sociable free spirits, who can always find a reason to smile.',
  tags: ['EXTROVERTED', 'INTUITIVE', 'FEELING', 'PROSPECTING'],
  traits: [
    { left: 'INTROVERTED', right: 'EXTROVERTED', score: 100, activeSide: 'right' },
    { left: 'OBSERVANT', right: 'INTUITIVE', score: 88, activeSide: 'right' },
    { left: 'THINKING', right: 'FEELING', score: 100, activeSide: 'right' },
    { left: 'JUDGING', right: 'PROSPECTING', score: 91, activeSide: 'right' },
  ],
  tabs: {
    overview: {
      title: 'Characteristics',
      content: [
        'ENFPs, also known as Campaigners, are enthusiastic, creative, and sociable free spirits.',
        'They are extroverted, intuitive, feeling and perceiving.',
        'ENFPs are known for their infectious energy and enthusiasm, their deep curiosity about the world, and their ability to inspire and motivate others.',
        'They thrive on human connections and seek to understand and explore new possibilities and ideas.'
      ]
    },
    strengths: {
      title: 'Strengths',
      content: [
        'Excellent communicators and motivators who inspire those around them.',
        'Highly creative with a unique ability to connect seemingly unrelated ideas.',
        'Intuitive and empathetic, able to understand others\' deeper emotions and motivations.',
        'Passionate about personal growth and exploring fresh perspectives.'
      ]
    },
    career: {
      title: 'Career Paths',
      content: [
        'Creative fields such as writing, design, and entertainment.',
        'People-oriented roles like counseling, coaching, and public relations.',
        'Innovative environments where brainstorming and unconventional ideas are valued.',
        'Non-profit and advocacy work that aligns with their personal values.'
      ]
    }
  },
  recommendedCourses: [
    { 
        id: 1, 
        category: "MARKETING",
        title: "Vibe Marketing", 
        description: "Build a brand that resonates on a human level. Master the art of emotional connection as an ENFP.",
        price: "$199.00",
        image: "/editorial_portrait_narrative_1775068974772.png" 
    },
    { 
        id: 2, 
        category: "ENTREPRENEURSHIP",
        title: "Solopreneur", 
        description: "Turn your creative energy into a sustainable business model that preserves your freedom.",
        price: "$249.00",
        image: "/minimalist_desk_premium_1775068995445.png" 
    },
    { 
        id: 3, 
        category: "ADVERTISING",
        title: "Facebook Ads Mastery", 
        description: "Reach the right audience with your message through precise targeting and storytelling.",
        price: "$159.00",
        image: "/architecture_page_preview_1775068911256.png" 
    }
  ]
}

const DashboardPersonality = () => {
  const containerRef = useRef(null)
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { results, loading } = useSelector((state) => state.personality)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    dispatch(fetchPersonalityResults())
  }, [dispatch])

  useLayoutEffect(() => {
    if (results) {
      window.scrollTo(0, 0)
      const ctx = gsap.context(() => {
        gsap.fromTo('.result-reveal', 
          { y: 30, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', stagger: 0.1 }
        )
      }, containerRef)
      return () => ctx.revert()
    }
  }, [results])

  if (loading && !results) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-accent/20 border-t-accent rounded-full animate-spin" />
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Loading Profile...</span>
        </div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-[#F3F6FB] text-[#344054]">
        <DashboardHeader />
        <main className="pt-36 pb-24 px-4 md:px-12 flex flex-col items-center justify-center text-center">
           <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-6 shadow-sm">
             <div className="w-16 h-16 bg-blue-50 border border-blue-200/80 rounded-2xl flex items-center justify-center mx-auto text-accent">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />
                </svg>
             </div>
             <div className="space-y-2">
               <h2 className="text-2xl font-bold text-slate-900">{t('noNeuralData') || 'No Personality Test Taken'}</h2>
               <p className="text-sm text-slate-600">{t('cognitiveNotCalibrated') || 'Take our short personality assessment to receive personalized course recommendations and career insights.'}</p>
             </div>
             <Link 
              to="/personality-test"
              className="inline-block px-8 py-3.5 bg-accent hover:bg-accent/90 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all"
             >
              {t('startAssessment') || 'Take Personality Test'}
             </Link>
           </div>
        </main>
      </div>
    )
  }

  // Map real data if available, fallback to mock for structure demo
  const resultsObj = Array.isArray(results) ? results[0] : results
  
  const displayData = {
    type: resultsObj?.personalityType || resultData.type,
    name: resultsObj?.personalityType === 'ENFP' ? 'Campaigner' : (resultsObj?.personalityType || resultData.name),
    shortIntro: resultsObj?.overview || resultData.shortIntro,
    tags: [
        resultsObj?.stats?.extroversionRatio > 50 ? 'EXTROVERTED' : 'INTROVERTED',
        resultsObj?.stats?.intuitionRatio > 50 ? 'INTUITIVE' : 'OBSERVANT',
        resultsObj?.stats?.feelingRatio > 50 ? 'FEELING' : 'THINKING',
        resultsObj?.stats?.perceivingRatio > 50 ? 'PROSPECTING' : 'JUDGING'
    ],
    traits: [
        { left: 'INTROVERTED', right: 'EXTROVERTED', score: resultsObj?.stats?.extroversionRatio || 50, activeSide: resultsObj?.stats?.extroversionRatio > 50 ? 'right' : 'left' },
        { left: 'OBSERVANT', right: 'INTUITIVE', score: resultsObj?.stats?.intuitionRatio || 50, activeSide: resultsObj?.stats?.intuitionRatio > 50 ? 'right' : 'left' },
        { left: 'THINKING', right: 'FEELING', score: resultsObj?.stats?.feelingRatio || 50, activeSide: resultsObj?.stats?.feelingRatio > 50 ? 'right' : 'left' },
        { left: 'JUDGING', right: 'PROSPECTING', score: resultsObj?.stats?.perceivingRatio || 50, activeSide: resultsObj?.stats?.perceivingRatio > 50 ? 'right' : 'left' },
    ],
    tabs: {
        overview: {
            title: 'Characteristics',
            content: resultsObj?.overview ? [resultsObj.overview] : resultData.tabs.overview.content
        },
        strengths: {
            title: 'Strengths',
            content: resultsObj?.strengths?.strengths || resultData.tabs.strengths.content
        },
        weaknesses: {
            title: 'Development Areas',
            content: resultsObj?.strengths?.weaknesses || []
        },
        career: {
            title: 'Career Environment',
            content: resultsObj?.career ? [resultsObj.career.environment, ...(resultsObj.career.careers || [])] : resultData.tabs.career.content
        }
    },
    recommendedCourses: resultsObj?.suitableCourses?.map(c => ({
        id: c._id,
        category: c.categoryId?.name?.toUpperCase() || "SKILL",
        title: c.title,
        description: c.description,
        image: c.thumbnail ? (c.thumbnail.startsWith('http') ? c.thumbnail : `https://api.divyamfin.com/${c.thumbnail}`) : "/news_placeholder.png"
    })) || resultData.recommendedCourses
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-[#F3F6FB] text-[#344054] pb-20">
      <DashboardHeader />
      
      <main className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto space-y-12">
        {/* 1. Profile Summary Header */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 md:p-12 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-8 result-reveal">
            <div className="w-36 h-36 bg-accent rounded-3xl flex items-center justify-center text-white shadow-sm shrink-0">
               <div className="text-center">
                 <span className="block text-4xl font-extrabold tracking-tight leading-none mb-1">{displayData.type}</span>
                 <span className="block text-[10px] font-bold tracking-wider text-blue-200 uppercase">Personality</span>
               </div>
            </div>
            <div className="text-center md:text-left space-y-4 flex-1">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-xs font-bold uppercase tracking-wider">
                 <span>Assessment Result</span>
               </div>
               <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                 Type: <span className="text-accent">{displayData.name}</span>
               </h1>
               <p className="text-sm md:text-base text-slate-600 max-w-2xl leading-relaxed">
                 {displayData.shortIntro}
               </p>
               <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
                 {displayData.tags.map((tag, i) => (
                     <span key={i} className="px-4 py-1.5 border border-slate-200 rounded-full text-xs font-semibold text-slate-700 bg-slate-50 uppercase">
                         {tag}
                     </span>
                 ))}
               </div>
            </div>
        </div>

        {/* 2. Calibration & Analysis Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Traits */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm space-y-6 result-reveal">
               <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">Personality Dimensions</h3>
                  <p className="text-xs text-slate-500">Breakdown across the key behavioral axes</p>
               </div>
               
               <div className="space-y-6 pt-2">
                 {displayData.traits.map((trait, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold">
                          <span className={trait.activeSide === 'left' ? 'text-accent' : 'text-slate-500'}>{trait.left}</span>
                          <span className={trait.activeSide === 'right' ? 'text-accent' : 'text-slate-500'}>{trait.right}</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-accent rounded-full transition-all duration-1000"
                            style={{ width: `${trait.score}%`, marginLeft: trait.activeSide === 'right' ? `${100 - trait.score}%` : 0 }}
                          />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                          <span>{trait.score}% {trait.activeSide === 'right' ? trait.right : trait.left}</span>
                      </div>
                    </div>
                 ))}
               </div>
            </div>

            {/* Right: Detailed Analysis Tabs */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm flex flex-col result-reveal space-y-6">
                <div className="flex border-b border-slate-200 gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {Object.keys(displayData.tabs).map((tabKey) => (
                        <button
                            key={tabKey}
                            onClick={() => setActiveTab(tabKey)}
                            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all capitalize
                                ${activeTab === tabKey ? 'bg-accent text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
                        >
                            {tabKey}
                        </button>
                    ))}
                </div>
                
                <div className="space-y-4 flex-1">
                    <h4 className="text-xl font-bold text-slate-900">{displayData.tabs[activeTab].title}</h4>
                    <div className="space-y-3">
                        {displayData.tabs[activeTab].content.map((p, i) => (
                            <p key={i} className="text-sm text-slate-600 leading-relaxed">
                                • {p}
                            </p>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* 3. Recommended Courses Section */}
        <div className="space-y-6 result-reveal">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">Recommended Courses</h2>
                    <p className="text-sm text-slate-600">Curated learning paths tailored to your personality profile.</p>
                </div>
                <Link 
                  to="/dashboard/courses"
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
                >
                  Browse Full Catalog
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {displayData.recommendedCourses.map((course) => (
                 <CourseCard key={course.id} item={course} />
               ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-6">
               <Link 
                  to="/personality-test"
                  className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold rounded-xl shadow-sm transition-all"
               >
                  {t('retakeProtocol') || 'Retake Personality Test'}
               </Link>
               <Link 
                  to="/dashboard"
                  className="px-8 py-3 bg-accent hover:bg-accent/90 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all"
               >
                  {t('systemOverview') || 'Go to Dashboard'}
               </Link>
            </div>
        </div>
      </main>
    </div>
  )
}

export default DashboardPersonality
