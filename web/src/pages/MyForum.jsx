import React, { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyThreads } from '../redux/slices/forumSlice'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import DashboardLoading from '../components/dashboard/DashboardLoading'

const MyForum = () => {
  const containerRef = useRef(null)
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { myThreads, myLoading, myTotal } = useSelector((state) => state.forum)

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchMyThreads())
  }, [dispatch])

  useEffect(() => {
    if (myLoading) return

    const ctx = gsap.context(() => {
        gsap.fromTo('.forum-reveal',
          { y: 20, autoAlpha: 0 },
          { 
            y: 0, 
            autoAlpha: 1, 
            duration: 0.6, 
            ease: 'power2.out', 
            stagger: 0.08,
            delay: 0.1
          }
        )
      }, containerRef)
      return () => ctx.revert()
  }, [myLoading, myThreads.length])

  const timeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.round((now - date) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 relative pb-16">
      <DashboardHeader />
      
      <main className="pt-24 pb-12 px-6 md:px-12">
        <div className="max-w-[1600px] mx-auto space-y-10">
          
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 forum-reveal opacity-0">
            <div className="space-y-2">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-accent text-xs font-semibold">
                  <span>Community Discourse</span>
               </div>
               <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {t('myDiscourse') || 'My Discourse'}
               </h1>
            </div>
            <p className="max-w-md text-xs md:text-sm text-slate-600 font-normal leading-relaxed text-left md:text-right">
               {t('discourseSub') || 'Archive of your community contributions and topics'}
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 forum-reveal opacity-0">
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex flex-col gap-1.5 group hover:border-blue-200 transition-all">
               <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t('totalThreads') || 'Total Threads'}</span>
               <span className="text-3xl font-extrabold text-slate-900">{myTotal || 0}</span>
            </div>
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex flex-col gap-1.5 group hover:border-blue-200 transition-all">
               <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t('engagement') || 'Likes Received'}</span>
               <span className="text-3xl font-extrabold text-slate-900">
                  {myThreads.reduce((acc, thread) => acc + (thread.likes?.length || 0), 0)}
               </span>
            </div>
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm flex flex-col gap-1.5 group hover:border-blue-200 transition-all">
               <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t('calibrations') || 'Total Replies'}</span>
               <span className="text-3xl font-extrabold text-slate-900">
                  {myThreads.reduce((acc, thread) => acc + (thread.replies?.length || 0), 0)}
               </span>
            </div>
          </div>

          {/* Content Area */}
          <div className="space-y-4">
            {myLoading && myThreads.length === 0 ? (
              <DashboardLoading />
            ) : myThreads.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {myThreads.map((thread) => (
                  <div key={thread._id} className="forum-reveal opacity-0 bg-white border border-slate-200/80 hover:border-blue-300 p-6 md:p-8 rounded-2xl shadow-sm hover:shadow-md transition-all group relative">
                     
                     <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                           <div className="flex items-center gap-2.5">
                              <span className="text-[10px] text-accent font-bold tracking-wider px-3 py-1 rounded-full border border-blue-200 bg-blue-50 uppercase">
                                 {thread.tags?.[0]?.toUpperCase() || '#GENERAL'}
                              </span>
                              <span className="text-xs text-slate-500 font-medium">{timeAgo(thread.createdAt)}</span>
                           </div>
                           {thread.isPinned && (
                              <div className="flex items-center gap-1.5 px-3 py-0.5 bg-blue-50 border border-blue-200 text-accent rounded-full text-[10px] font-bold uppercase">
                                 <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M21 10h-8V2l-7 12h5v8l7-12h-3z"/></svg>
                                 Pinned
                              </div>
                           )}
                        </div>

                        <div className="space-y-1.5">
                           <h2 className="text-xl md:text-2xl text-slate-900 font-bold leading-tight group-hover:text-accent transition-colors">
                              {thread.title}
                           </h2>
                           <p className="text-sm text-slate-600 leading-relaxed max-w-4xl line-clamp-2 font-normal">
                              {thread.content}
                           </p>
                        </div>

                        <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                           <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 text-xs font-semibold">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
                              <span>{thread.likes?.length || 0} {t('likes') || 'Likes'}</span>
                           </div>
                           <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 text-xs font-semibold">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                              <span>{thread.replies?.length || 0} {t('replies') || 'Replies'}</span>
                           </div>
                           <Link to={`/dashboard/forum`} className="ml-auto text-xs text-white font-bold uppercase tracking-wider bg-accent hover:bg-blue-800 px-5 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer">
                              {t('viewDetails') || 'View Discourse'}
                           </Link>
                        </div>
                     </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-24 flex flex-col items-center justify-center gap-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm forum-reveal opacity-0">
                <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                  <h3 className="text-base font-bold text-slate-700">{t('noContributionsFound') || 'No contributions found'}</h3>
                  <p className="text-xs text-slate-500">{t('noThreadsStarted') || "You haven't started any forum threads yet"}</p>
                </div>
                <Link 
                  to="/dashboard/forum"
                  className="mt-2 text-xs text-white font-bold uppercase tracking-wider bg-accent hover:bg-blue-800 px-6 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  {t('startNewTopic') || 'Join the conversation'}
                </Link>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  )
}

export default MyForum
