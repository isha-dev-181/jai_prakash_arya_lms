import React from 'react'
import { useSelector } from 'react-redux'
import { useLanguage } from '../../context/LanguageContext'

const TopLearners = ({ learners = [] }) => {
  const { user } = useSelector(state => state.auth)
  const { t } = useLanguage()

  return (
    <div className="space-y-4 font-inter">
      <div className="flex justify-between items-center">
        <h4 className="font-inter text-xl text-[#0B315B] font-extrabold tracking-tight">{t('topLearners')}</h4>
        <div className="h-[1px] w-12 bg-[#0B315B]/15" />
      </div>

      <div className="space-y-2.5">
        {learners.slice(0, 5).map((learner, index) => {
          const learnerData = learner.userId || {}
          const isMe = learnerData._id === user?._id || learnerData._id === user?.id
          return (
            <div
              key={learnerData._id || index}
              className={`p-4 rounded-2xl border flex items-center justify-between group transition-all duration-300
                ${isMe ? 'border-[#D6A63D] bg-[#F3F6FB] shadow-xs' : 'border-[#0B315B]/10 bg-white hover:border-[#14559A]/40'}`}
            >
              <div className="flex items-center gap-4">
                <span className={`font-inter text-xs font-extrabold ${isMe ? 'text-[#0B315B]' : 'text-slate-400'}`}>
                  {(index + 1).toString().padStart(2, '0')}
                </span>

                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-inter text-xs font-bold
                    ${isMe ? 'bg-[#0B315B] text-white shadow-xs' : 'bg-[#F3F6FB] border border-[#0B315B]/15 text-[#0B315B]'}`}>
                    {learnerData.fullName?.[0] || 'U'}
                  </div>
                  <span className={`font-inter text-sm font-bold ${isMe ? 'text-[#0B315B]' : 'text-[#344054]'}`}>
                    {learnerData.fullName} {isMe ? '(You)' : ''}
                  </span>
                </div>
              </div>

              <span className={`font-inter text-xs font-extrabold ${isMe ? 'text-[#0B315B]' : 'text-[#14559A]'}`}>
                {learner.xp.toLocaleString()} XP
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const UpcomingDeadlines = ({ assignments = [] }) => {
  const { t } = useLanguage()

  return (
    <div className="space-y-4 font-inter">
      <div className="flex justify-between items-center">
        <h4 className="font-inter text-xl text-[#0B315B] font-extrabold tracking-tight">{t('upcomingDeadlines')}</h4>
        <div className="h-[1px] w-12 bg-[#0B315B]/15" />
      </div>

      <div className="space-y-3">
        {assignments.length === 0 ? (
          <div className="p-6 bg-white border border-[#0B315B]/10 rounded-3xl text-center">
            <p className="font-inter text-xs text-slate-500 font-medium">{t('noPendingAssignments')}</p>
          </div>
        ) : (
          assignments.slice(0, 3).map((assignment) => (
            <div key={assignment.id} className="p-5 border border-[#0B315B]/10 bg-white rounded-3xl space-y-2 relative overflow-hidden group hover:border-[#14559A]/40 transition-all shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-inter text-xs text-[#0B315B] font-bold px-2.5 py-0.5 rounded-full border border-[#D6A63D]/40 bg-[#D6A63D]/15">{t('pending')}</span>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#14559A]">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="16" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
              </div>
              <h5 className="font-inter text-base text-[#0B315B] font-bold group-hover:text-[#14559A] transition-colors">{assignment.title}</h5>
              <p className="font-inter text-xs text-slate-500 font-medium">{t('submissionRequired')}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

const DashboardSidebar = () => {
  const { data: dashData } = useSelector(state => state.dashboard)
  const { t } = useLanguage()
  const stats = dashData?.profile?.stats || {}

  return (
    <div className="space-y-8 w-full font-inter">
      {/* Quick Stats Grid - 4 Full Width Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-6 border border-[#0B315B]/10 bg-white rounded-3xl text-center space-y-2 group hover:border-[#14559A]/40 transition-all shadow-xs">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto text-[#14559A] transition-colors">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" strokeWidth="2" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="currentColor" strokeWidth="2" />
          </svg>
          <p className="font-inter text-3xl md:text-4xl text-[#0B315B] font-extrabold leading-none">
            {stats.enrolledCourses || '0'}
          </p>
          <p className="font-inter text-xs text-slate-500 font-semibold">{t('activeCoursesCount')}</p>
        </div>

        <div className="p-6 border border-[#0B315B]/10 bg-white rounded-3xl text-center space-y-2 group hover:border-[#14559A]/40 transition-all shadow-xs">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto text-[#D6A63D] transition-colors">
            <circle cx="12" cy="8" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" stroke="currentColor" strokeWidth="2" />
          </svg>
          <p className="font-inter text-3xl md:text-4xl text-[#0B315B] font-extrabold leading-none">
            {stats.certificatesEarned || '0'}
          </p>
          <p className="font-inter text-xs text-slate-500 font-semibold">{t('certificatesEarned')}</p>
        </div>

        <div className="p-6 border border-[#0B315B]/10 bg-white rounded-3xl text-center space-y-2 group hover:border-[#14559A]/40 transition-all shadow-xs">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto text-[#14559A] transition-colors">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="font-inter text-3xl md:text-4xl text-[#0B315B] font-extrabold leading-none">
            {(stats.xp || 0).toLocaleString()}
          </p>
          <p className="font-inter text-xs text-slate-500 font-semibold">{t('totalXP')}</p>
        </div>

        <div className="p-6 border border-[#0B315B]/10 bg-white rounded-3xl text-center space-y-2 group hover:border-[#14559A]/40 transition-all shadow-xs">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto text-[#14559A] transition-colors">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22 4L12 14.01l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="font-inter text-3xl md:text-4xl text-[#0B315B] font-extrabold leading-none">
            {stats.completedModules ?? stats.completedCourses ?? '0'}
          </p>
          <p className="font-inter text-xs text-slate-500 font-semibold">{t('completedModules')}</p>
        </div>
      </div>

      {/* Top Learners & Upcoming Deadlines Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <TopLearners learners={dashData?.topLearners || []} />
        <UpcomingDeadlines assignments={dashData?.upcomingAssignments || []} />
      </div>
    </div>
  )
}

export default DashboardSidebar
