import React from 'react'
import { useSelector } from 'react-redux'
import { useLanguage } from '../../context/LanguageContext'

const DashboardHero = () => {
  const { user } = useSelector(state => state.auth)
  const { data: dashData } = useSelector(state => state.dashboard)
  const { t } = useLanguage()
  
  const displayName = dashData?.profile?.fullName?.split(' ')[0] || user?.fullName?.split(' ')[0] || 'Student'
  
  const activeCourses = dashData?.activeCourses || []
  const completionRate = activeCourses.length > 0 
    ? Math.round(activeCourses.reduce((acc, curr) => acc + (curr.progress || 0), 0) / activeCourses.length)
    : 0

  const currentXP = dashData?.profile?.stats?.xp || 0
  const currentLevel = dashData?.profile?.stats?.level || 'Beginner'
  
  const circumference = 2 * Math.PI * 45; // radius 45
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;

  return (
    <div className="relative h-full min-h-[340px] p-8 md:p-10 border border-[#0B315B]/10 bg-white rounded-3xl shadow-xs overflow-hidden flex flex-col justify-between group font-inter">
      
      {/* Top Section: Header & Progress Ring */}
      <div className="flex justify-between items-center z-10">
         <div className="flex items-center gap-2.5 px-3.5 py-1.5 bg-[#F3F6FB] border border-[#0B315B]/15 rounded-full">
            <div className="w-2 h-2 bg-[#14559A] rounded-full animate-pulse" />
            <span className="font-inter text-xs text-[#0B315B] font-bold">{t('systemActive')}</span>
         </div>
         
         {/* Circular Progress Ring */}
         <div className="relative flex items-center justify-center w-20 h-20">
            <svg className="w-full h-full rotate-[-90deg]">
               <circle cx="40" cy="40" r="35" fill="none" stroke="#e2e8f0" strokeWidth="6" />
               <circle cx="40" cy="40" r="35" fill="none" stroke="currentColor" strokeWidth="6" strokeDasharray={2 * Math.PI * 35} strokeDashoffset={2 * Math.PI * 35 - (completionRate / 100) * 2 * Math.PI * 35} className="text-[#0B315B] transition-all duration-1000 ease-out" />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
               <span className="font-inter text-base font-extrabold text-[#0B315B]">{completionRate}%</span>
            </div>
         </div>
      </div>

      {/* Main Content */}
      <div className="space-y-3 my-6 z-10 relative">
         <h1 className="font-inter text-3xl sm:text-4xl md:text-5xl text-[#0B315B] font-extrabold tracking-tight leading-tight">
            {t('welcomeHello')}, <span className="text-[#14559A]">{displayName}</span>
         </h1>
         <p className="font-inter text-sm text-[#344054] max-w-md font-medium leading-relaxed">
            {t('onTrack')}
         </p>
      </div>

      {/* Bottom Stats Ribbon */}
      <div className="pt-6 border-t border-[#0B315B]/10 flex flex-wrap items-center gap-6 md:gap-10 z-10">
         <div>
            <span className="font-inter text-xs text-slate-500 block font-semibold mb-1">{t('currentXP')}</span>
            <span className="font-inter text-xl font-extrabold text-[#0B315B]">{currentXP} XP</span>
         </div>
         <div className="h-8 w-[1px] bg-slate-200" />
         <div>
            <span className="font-inter text-xs text-slate-500 block font-semibold mb-1">{t('carrierLevel')}</span>
            <span className="font-inter text-xl font-extrabold text-[#14559A]">{currentLevel}</span>
         </div>
      </div>
    </div>
  )
}

export default DashboardHero
