import React, { useEffect, useState, useLayoutEffect, useMemo } from 'react'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyEnrollments } from '../redux/slices/enrollmentSlice'
import { useLanguage } from '../context/LanguageContext'
import { API_BASE } from '../utils/apiBase'
import authorizedFetch from '../utils/apiClient'

import DashboardLoading from '../components/dashboard/DashboardLoading'

const MyCourses = () => {
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { enrollments, loading, error } = useSelector((state) => state.enrollment)
  const [activeFilter, setActiveFilter] = useState('ALL COURSES')
  const [claimingCourseId, setClaimingCourseId] = useState(null)
  const [certActionError, setCertActionError] = useState('')
  const navigate = useNavigate()

  const handleClaimCertificate = async (courseId) => {
    if (!courseId || claimingCourseId) return
    setClaimingCourseId(courseId)
    setCertActionError('')
    try {
      const res = await authorizedFetch('/certificates', {
        method: 'POST',
        body: JSON.stringify({ type: 'course', course_id: courseId }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json?.success) {
        setCertActionError(json?.message || 'Could not generate certificate for this course.')
        return
      }
      const newCertId = json?.data?._id || json?.data?.id
      await dispatch(fetchMyEnrollments())
      if (newCertId) {
        window.open(`${API_BASE}/certificates/${newCertId}/view`, '_blank', 'noopener,noreferrer')
      }
    } catch (err) {
      setCertActionError(err?.message || 'Failed to generate certificate.')
    } finally {
      setClaimingCourseId(null)
    }
  }

  useEffect(() => {
    dispatch(fetchMyEnrollments())
  }, [dispatch])

  // Filter Logic
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter(item => {
      if (!item.course) return false // Hide legacy/deleted courses from curriculum view
      if (activeFilter === 'ALL COURSES') return true
      if (activeFilter === 'IN PROGRESS') return item.progressPercentage < 100
      if (activeFilter === 'COMPLETED') return item.iscompleted || item.progressPercentage === 100
      return true
    })
  }, [enrollments, activeFilter])

  // Statistics
  const activeCount = useMemo(() => enrollments.filter(item => item.status === 'active' && item.course).length, [enrollments])
  const avgProgress = useMemo(() => {
    return enrollments.length > 0 
      ? Math.round(enrollments.reduce((acc, item) => acc + (item.progressPercentage || 0), 0) / enrollments.length) 
      : 0
  }, [enrollments])

  useLayoutEffect(() => {
    if (loading) return

    // Archival Reveal Sequence
    let ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } })
      
      tl.fromTo('.curriculum-header', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0.2)
      tl.fromTo('.filter-bar', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, '-=0.8')
      tl.fromTo('.course-card', { y: 40, autoAlpha: 0, rotateX: -4 }, { y: 0, autoAlpha: 1, rotateX: 0, stagger: 0.1 }, '-=0.6')
    })

    return () => ctx.revert()
  }, [loading, activeFilter])

  return (
    <div className="min-h-screen bg-slate-50 relative pb-16">
      <DashboardHeader />
      
      <main className="pt-24 pb-12 px-6 md:px-12">
        <div className="max-w-[1600px] mx-auto space-y-10">
          
          {/* CURRICULUM HEADER */}
          <div className="flex flex-col md:flex-row md:items-end justify-between items-start gap-8 curriculum-header opacity-0 invisible">
            <div className="space-y-2">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-accent text-xs font-semibold">
                  <span>{t('continuingEducation') || 'Continuing Education'}</span>
               </div>
               <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                   {t('myCurriculum') || 'My Curriculum'}
               </h1>
            </div>
            
            <div className="flex gap-8 md:gap-16 items-center self-end md:self-auto">
               <div className="text-right group relative">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-bold">{t('activeCoursesLabel') || 'Active Courses'}</p>
                  <p className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-none">
                     {activeCount < 10 ? `0${activeCount}` : activeCount}
                  </p>
               </div>
               <div className="text-right group relative">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-bold">{t('completionRateLabel') || 'Completion Rate'}</p>
                  <p className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-none">{avgProgress}<span className="text-accent">%</span></p>
               </div>
            </div>
          </div>

          {/* TACTICAL FILTER BAR */}
          <div className="filter-bar flex flex-col md:flex-row justify-between items-center py-4 border-y border-slate-200/80 gap-6 opacity-0 invisible">
             <div className="relative group w-full md:w-auto flex items-center">
                <div className="relative flex-1 md:w-80 group">
                  <input 
                    type="text" 
                    placeholder={t('searchArchive') || 'Search courses...'} 
                    className="bg-white border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 pl-10 pr-4 py-2.5 w-full transition-all duration-200 rounded-l-xl"
                  />
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent transition-colors"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                </div>
                <button className="bg-accent hover:bg-blue-800 text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all rounded-r-xl cursor-pointer">
                  {t('searchBtn') || 'Search'}
                </button>
             </div>
             
             <div className="w-full md:w-auto overflow-x-auto no-scrollbar scrollbar-hide">
                <div className="flex items-center gap-2 bg-slate-100/80 p-1.5 border border-slate-200/80 rounded-2xl min-w-max md:min-w-0">
                   {[
                     { id: 'ALL COURSES', label: t('allCourses') || 'All Courses' },
                     { id: 'IN PROGRESS', label: t('inProgress') || 'In Progress' },
                     { id: 'COMPLETED', label: t('completed') || 'Completed' },
                     { id: 'WISHLIST', label: t('wishlist') || 'Wishlist' }
                   ].map(({ id, label }) => (
                      <button 
                        key={id}
                        onClick={() => setActiveFilter(id)}
                        className={`text-xs font-bold uppercase tracking-wider transition-all relative px-4 py-2.5 rounded-xl whitespace-nowrap cursor-pointer
                          ${activeFilter === id ? 'text-white bg-accent shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'}`}
                      >
                         {label}
                      </button>
                   ))}
                </div>
             </div>
          </div>

          {/* ARCHIVAL GRID FLOW */}
          {certActionError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl flex items-center justify-between">
              <span>{certActionError}</span>
              <button type="button" onClick={() => setCertActionError('')} className="underline ml-4 cursor-pointer">Dismiss</button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 min-h-[400px] relative">
             {loading && (
                <div className="col-span-full">
                   <DashboardLoading />
                </div>
             )}

             {!loading && filteredEnrollments.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-28 space-y-4">
                   <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 5H9.5a4.5 4.5 0 000 9h5a4.5 4.5 0 010 9H6" /></svg>
                   </div>
                   <p className="text-xs text-slate-600 font-bold uppercase tracking-wider">No Active Modules Found in Archive</p>
                </div>
             )}

             {filteredEnrollments.map((item, i) => (
                <div key={item._id || i} className="course-card group bg-white border border-slate-200/80 transition-all duration-300 relative overflow-hidden opacity-0 invisible hover:border-blue-300 rounded-2xl shadow-sm hover:shadow-md flex flex-col min-h-[500px]">
                   
                   {/* 1. Image Section */}
                   <div className="w-full aspect-[16/10] relative overflow-hidden border-b border-slate-100 shrink-0">
                      <img 
                        src={(() => {
                            const thumb = item.course?.thumbnail;
                            if (!thumb) return '/news_placeholder.png';
                            if (thumb.startsWith('http')) return thumb;
                            const rawBase = API_BASE;
                            const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                            return `${baseUrl}${thumb.startsWith('/') ? '' : '/'}${thumb}`;
                        })()} 
                        alt={item.course?.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" 
                      />
                   </div>
 
                   {/* 2. Text Content */}
                   <div className="p-6 flex flex-col flex-grow space-y-5 z-10 relative">
                      <div className="space-y-3">
                         {/* Status and Price Badges */}
                         <div className="flex items-center gap-2 flex-wrap">
                            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
                               <span className="text-[11px] text-accent font-bold uppercase tracking-wider leading-none">
                                  {(item.iscompleted || Math.round(Math.max(item.progressPercentage || 0, item.course?.overallProgress || 0)) >= 100) ? 'Completed' : 'In Progress'}
                               </span>
                            </div>
                            {(() => {
                               const rawPrice = item.coursePlan?.salePrice || item.coursePlan?.price || item.course?.salePrice || item.course?.price || item.order?.grandTotal;
                               const numPrice = typeof rawPrice === 'number' ? rawPrice : (parseFloat(rawPrice) || 0);
                               const priceText = numPrice > 0 ? `₹${numPrice.toLocaleString('en-IN')}` : 'FREE';
                               return (
                                  <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                                     <span className="text-[11px] text-emerald-800 font-bold uppercase tracking-wider leading-none">
                                        Price: {priceText}
                                     </span>
                                  </div>
                               );
                            })()}
                         </div>
  
                         <h2 className="text-xl md:text-2xl text-slate-900 group-hover:text-accent transition-colors duration-200 leading-snug font-bold tracking-tight line-clamp-2">
                            {item.course?.title}
                         </h2>
  
                         {/* Metadata Grid */}
                         <div className="grid grid-cols-1 gap-y-2.5 pt-1">
                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-600">
                               <div className="flex items-center gap-2">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                  <span className="text-xs font-medium text-slate-600">
                                     Enrolled: {item.enrolledAt ? new Date(item.enrolledAt).toLocaleDateString() : 'N/A'}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                                  <span className="text-xs font-medium text-slate-600">{item.course?.difficulty || 'Medium'}</span>
                                </div>
                            </div>
 
                            <div className="flex flex-wrap gap-x-6 gap-y-2">
                               <div className="flex items-center gap-2 text-red-600">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 4H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>
                                  <span className="text-xs font-medium text-red-600 truncate max-w-[160px]">
                                     Expires: {item.accessExpiry ? new Date(item.accessExpiry).toLocaleDateString() : 'Lifetime'}
                                  </span>
                                </div>
                            </div>
                         </div>
                      </div>
  
                      {/* Progress Area */}
                      <div className="space-y-2 pt-2 mt-auto">
                         <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider">
                            <span className="text-slate-500">Progress</span>
                            <span className="text-slate-900 font-bold">{Math.round(Math.max(item.progressPercentage || 0, item.course?.overallProgress || 0))}%</span>
                         </div>
                         <div className="h-2 bg-slate-100 rounded-full relative overflow-hidden">
                            <div 
                               className="absolute top-0 left-0 h-full bg-accent transition-all duration-700 ease-out rounded-full" 
                               style={{ width: `${Math.round(Math.max(item.progressPercentage || 0, item.course?.overallProgress || 0))}%` }} 
                            />
                         </div>
                      </div>
  
                      {/* Action Links */}
                      {(() => {
                         const targetCourseId = item.course?._id || item.courseId;
                         const progressVal = Math.round(Math.max(item.progressPercentage || 0, item.course?.overallProgress || 0));
                         const isCourseDone = Boolean(item.iscompleted || progressVal >= 100);
                         const certId = item.certificate?._id || item.certificate?.id;
                         const certDisabled = item.course?.certificateTemplate === 'false';

                         return (
                            <div className="pt-2 space-y-2.5">
                               {certId && (
                                 <div className="grid grid-cols-2 gap-2">
                                   <a
                                     href={`${API_BASE}/certificates/${certId}/view`}
                                     target="_blank"
                                     rel="noreferrer"
                                     className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200 hover:border-emerald-600 text-[11px] font-bold uppercase tracking-wider transition-all rounded-xl text-center flex items-center justify-center gap-1.5"
                                   >
                                     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                                     <span>Certificate</span>
                                   </a>
                                   <a
                                     href={`${API_BASE}/certificates/${certId}/pdf`}
                                     className="py-2.5 px-3 bg-slate-50 hover:bg-slate-800 text-slate-700 hover:text-white border border-slate-200 hover:border-slate-800 text-[11px] font-bold uppercase tracking-wider transition-all rounded-xl text-center flex items-center justify-center gap-1.5"
                                   >
                                     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                     <span>Download</span>
                                   </a>
                                 </div>
                               )}

                               {isCourseDone && !certId && !certDisabled && (
                                 <button
                                   type="button"
                                   onClick={() => handleClaimCertificate(targetCourseId)}
                                   disabled={claimingCourseId === targetCourseId}
                                   className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider transition-all rounded-xl shadow-sm text-center cursor-pointer flex items-center justify-center gap-2"
                                 >
                                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                                   <span>{claimingCourseId === targetCourseId ? 'Generating Certificate...' : 'Get Certificate'}</span>
                                 </button>
                               )}

                               <button 
                                  onClick={() => navigate(`/dashboard/course/${targetCourseId}`)}
                                  className="w-full py-3 bg-accent hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider transition-all rounded-xl shadow-sm text-center cursor-pointer"
                               >
                                  Continue Learning
                               </button>
                            </div>
                         );
                      })()}
                   </div>
                </div>
             ))}
          </div>

        </div>
      </main>
    </div>
  )
}

export default MyCourses
