import React from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import bannerImg from '../../assets/images/banner.png'
import { useLanguage } from '../../context/LanguageContext'
import { resolveCourseImage } from '../../utils/courseMedia'

const ContinueLearning = () => {
  const navigate = useNavigate()
  const { data: dashData } = useSelector(state => state.dashboard)
  const { t } = useLanguage()
  const lastSession = dashData?.continueLearning?.[0]

  if (!lastSession) return null;

  // Find thumbnail from activeCourses
  const sessionCourseId = lastSession.courseId != null ? String(lastSession.courseId) : ''
  const activeCourse = dashData?.activeCourses?.find(
    (c) => c.courseId != null && String(c.courseId) === sessionCourseId
  )
  const thumbnail = resolveCourseImage(activeCourse, bannerImg)

  const percentage = Math.round(lastSession.completionPercentage || 0)

  return (
    <div className="relative w-full h-full min-h-[360px] rounded-3xl overflow-hidden group border border-card-border shadow-card flex flex-col justify-end">
      {/* Full Background Image */}
      <div className="absolute inset-0 w-full h-full">
         <img src={thumbnail} alt="Course Artwork" className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-1000" />
      </div>
      
      {/* Heavy Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/80 to-transparent" />
      
      {/* Top Header Floating */}
      <div className="absolute top-6 left-8 right-8 flex justify-between items-center z-10">
         <span className="bg-white/15 backdrop-blur-md border border-white/25 rounded-full px-4 py-1.5 font-inter text-xs text-white font-semibold">
            {activeCourse?.title || 'Course'}
         </span>
         <button
            onClick={() => navigate(`/dashboard/course/${lastSession.courseId}`)}
            className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25 group-hover:bg-[#0B315B] group-hover:border-[#0B315B] transition-colors"
         >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-white group-hover:translate-x-0.5 transition-transform">
               <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2.5" />
            </svg>
         </button>
      </div>

      {/* Main Content (Bottom Aligned) */}
      <div className="relative z-10 p-8 pt-20 w-full">
         <p className="font-inter text-xs text-[#D6A63D] font-bold mb-2">
            {t('continueLearning')}
         </p>
         <h3 className="font-inter text-2xl sm:text-3xl md:text-4xl text-white font-extrabold leading-tight tracking-tight max-w-2xl">
            {lastSession.videoTitle} {lastSession.lessonTitle ? `- ${lastSession.lessonTitle}` : ''}
         </h3>
         
         {/* Progress Bar & Actions */}
         <div className="flex flex-col md:flex-row gap-6 justify-between items-end mt-8">
            <div className="w-full md:w-2/3 space-y-3">
               <div className="flex justify-between items-center text-white/80">
                  <span className="font-inter text-xs font-semibold">{t('progress')}</span>
                  <span className="font-inter text-xs font-bold text-white">{percentage}%</span>
               </div>
               <div className="w-full h-[6px] bg-white/20 rounded-full overflow-hidden">
                  <div 
                     className="h-full bg-[#D6A63D] transition-all duration-1000 rounded-full" 
                     style={{ width: `${percentage}%` }}
                  />
               </div>
            </div>
            
            <button 
               onClick={() => navigate(`/dashboard/course/${lastSession.courseId}`)}
               className="w-full md:w-auto bg-[#D6A63D] hover:bg-[#c5962e] text-[#0B315B] px-7 py-3 rounded-full font-inter text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2.5 shrink-0 cursor-pointer"
            >
               {t('resume')}
               <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M5 3L19 12L5 21V3Z" />
               </svg>
            </button>
         </div>
      </div>
    </div>
  )
}

export default ContinueLearning
