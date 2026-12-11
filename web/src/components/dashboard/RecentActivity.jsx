import React from 'react'
import { useSelector } from 'react-redux'
import { useLanguage } from '../../context/LanguageContext'

const RecentActivity = () => {
  const { data: dashData } = useSelector(state => state.dashboard)
  const { t } = useLanguage()

  const submissions = (dashData?.recentSubmissions || []).map(s => ({
    id: `sub-${s.id}`,
    type: 'quiz',
    title: `Submitted: ${s.assignmentTitle}`,
    meta: s.status ? s.status.charAt(0).toUpperCase() + s.status.slice(1).toLowerCase() : 'Submitted',
    displayTime: new Date(s.submittedAt).toLocaleDateString(),
    rawTime: new Date(s.submittedAt).getTime()
  }))

  const news = (dashData?.recentNews || []).map(n => ({
    id: `news-${n._id}`,
    type: 'resource',
    title: `Blog: ${n.title}`,
    meta: 'Read Updates',
    displayTime: new Date(n.publishedAt).toLocaleDateString(),
    rawTime: new Date(n.publishedAt).getTime()
  }))

  const activityData = [...submissions, ...news].sort((a, b) => b.rawTime - a.rawTime).slice(0, 5)

  if (activityData.length === 0) return null

  return (
    <div className="space-y-6 font-inter">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="font-inter text-2xl md:text-3xl text-[#0B315B] font-extrabold tracking-tight">{t('recentActivity')}</h2>
        <div className="h-[1px] flex-1 bg-[#0B315B]/10 mx-6 hidden md:block" />
        <button className="font-inter text-xs text-[#14559A] font-bold hover:text-[#0B315B] transition-colors">
          {t('auditTrail')}
        </button>
      </div>

      <div className="space-y-3">
        {activityData.map((item) => (
          <div key={item.id} className="relative bg-white border border-[#0B315B]/10 p-5 rounded-3xl flex flex-col md:flex-row gap-6 items-center justify-between group hover:border-[#14559A]/40 shadow-xs transition-all duration-300">
            <div className="flex items-center gap-5 w-full md:w-auto">
              {/* Icon Identifier */}
              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-all duration-300
                ${item.type === 'quiz' ? 'border-[#D6A63D]/40 bg-[#D6A63D]/15 text-[#0B315B]' : 'border-[#0B315B]/10 bg-[#F3F6FB] text-[#0B315B]'}`}>
                {item.type === 'quiz' && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17L4 12" />
                  </svg>
                )}
                {item.type === 'reply' && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                )}
                {item.type === 'resource' && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                )}
              </div>

              <div className="space-y-1">
                <h4 className="font-inter text-base text-[#0B315B] font-bold group-hover:text-[#14559A] transition-colors">
                  {item.title.split(':').map((part, i) => (
                    i === 1 ? <span key={i} className="text-[#14559A] ml-1.5 font-semibold">{part}</span> : <span key={i}>{part}</span>
                  ))}
                </h4>
                <p className="font-inter text-xs text-slate-500 font-semibold">
                  {item.meta}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-slate-500">
              <span className="font-inter text-xs font-medium">{item.displayTime}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RecentActivity
