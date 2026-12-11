import React from 'react'
import { useSelector } from 'react-redux'
import { useLanguage } from '../../context/LanguageContext'

const WeeklyGoals = () => {
  const { user } = useSelector(state => state.auth)
  const { data: dashData } = useSelector(state => state.dashboard)
  const { t } = useLanguage()
  
  const activeCourses = dashData?.activeCourses || []
  const percentage = activeCourses.length > 0 
    ? Math.round(activeCourses.reduce((acc, curr) => acc + (curr.progress || 0), 0) / activeCourses.length)
    : 0

  const enrolledCourses = dashData?.profile?.stats?.enrolledCourses || 0
  const completedCourses = dashData?.profile?.stats?.completedCourses || 0

  const radius = 55
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="p-8 border border-[#0B315B]/10 bg-white rounded-3xl shadow-xs flex flex-col items-center justify-between space-y-6 h-full relative overflow-hidden font-inter">
      
      <div className="text-center space-y-1">
         <h3 className="font-inter text-2xl text-[#0B315B] font-extrabold tracking-tight">{t('weeklyGoalsTitle')}</h3>
         <p className="font-inter text-xs text-[#14559A] font-semibold">{t('focusConsistency')}</p>
      </div>

      <div className="relative w-40 h-40 flex items-center justify-center my-2">
         <svg className="w-full h-full -rotate-90">
            {/* Background Circle */}
            <circle 
              cx="80" cy="80" r={radius} 
              stroke="#e2e8f0" strokeWidth="6" fill="none"
            />
            {/* Progress Circle */}
            <circle 
              cx="80" cy="80" r={radius} 
              stroke="currentColor" strokeWidth="6" fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="text-[#0B315B] transition-all duration-1000 ease-out"
            />
         </svg>
         <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-inter text-3xl font-extrabold text-[#0B315B] tracking-tight">{percentage}%</span>
            <span className="font-inter text-xs text-slate-500 font-semibold mt-0.5">{t('completed')}</span>
         </div>
      </div>

      <div className="w-full grid grid-cols-2 gap-3 text-center border-t border-[#0B315B]/10 pt-4">
         <div>
            <span className="font-inter text-xs text-slate-500 block font-semibold mb-0.5">{t('enrolledCourses')}</span>
            <span className="font-inter text-lg font-extrabold text-[#0B315B]">{enrolledCourses}</span>
         </div>
         <div>
            <span className="font-inter text-xs text-slate-500 block font-semibold mb-0.5">{t('completed')}</span>
            <span className="font-inter text-lg font-extrabold text-[#14559A]">{completedCourses}</span>
         </div>
      </div>
      
      <button className="font-inter text-xs text-[#0B315B] font-bold hover:text-[#14559A] transition-colors pt-1">
        Edit Goals
      </button>
    </div>
  )
}

export default WeeklyGoals
