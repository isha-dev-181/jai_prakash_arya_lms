import React, { useEffect, useRef, useState, useMemo } from 'react'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMySubmissions } from '../redux/slices/assignmentSlice'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardLoading from '../components/dashboard/DashboardLoading'
import { useLanguage } from '../context/LanguageContext'

const MySubmissions = () => {
   const containerRef = useRef(null)
   const dispatch = useDispatch()
   const { t } = useLanguage()
   const { submissions, loading } = useSelector((state) => state.assignments)
   const [selectedSub, setSelectedSub] = useState(null)
   const [searchQuery, setSearchQuery] = useState('')

   const filteredSubmissions = useMemo(() => {
      return submissions.filter(sub => {
         const title = sub.assignmentId?.title?.toLowerCase() || ''
         const course = sub.assignmentId?.courseName?.toLowerCase() || ''
         const lesson = sub.assignmentId?.lessonName?.toLowerCase() || ''
         const query = searchQuery.toLowerCase()
         return title.includes(query) || course.includes(query) || lesson.includes(query)
      })
   }, [submissions, searchQuery])

   useEffect(() => {
      window.scrollTo(0, 0)
      dispatch(fetchMySubmissions())
   }, [dispatch])

   useEffect(() => {
      if (!loading && submissions.length >= 0) {
         const ctx = gsap.context(() => {
            gsap.fromTo('.sub-reveal',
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
      }
   }, [loading, submissions.length, selectedSub])

   const formatDate = (dateString) => {
      if (!dateString) return 'N/A';
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
         year: 'numeric',
         month: 'short',
         day: 'numeric'
      });
   };

   const formatTime = (dateString) => {
      if (!dateString) return 'N/A';
      return new Date(dateString).toLocaleTimeString('en-US', {
         hour: '2-digit',
         minute: '2-digit'
      });
   };

   const handleDownload = async (fileUrl, fileName) => {
      try {
         const response = await fetch(fileUrl);
         const blob = await response.blob();
         const url = window.URL.createObjectURL(blob);
         const link = document.createElement('a');
         link.href = url;
         link.setAttribute('download', fileName || 'submission_file');
         document.body.appendChild(link);
         link.click();
         link.parentNode.removeChild(link);
         window.URL.revokeObjectURL(url);
      } catch (error) {
         console.error('Download failed:', error);
         window.open(fileUrl, '_blank');
      }
   };

   const getStatusBadge = (status) => {
      switch (status?.toLowerCase()) {
         case 'submitted': return 'bg-purple-50 text-purple-700 border-purple-200';
         case 'graded': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
         case 'pending': return 'bg-amber-50 text-amber-800 border-amber-200';
         default: return 'bg-slate-100 text-slate-700 border-slate-200';
      }
   };

   if (selectedSub) {
      return (
         <div ref={containerRef} className="min-h-screen bg-slate-50 relative pb-16">
            <DashboardHeader />

            <main className="pt-24 pb-12 px-6 md:px-12">
               <div className="max-w-[1600px] mx-auto space-y-8">
                  {/* Back button */}
                  <div className="sub-reveal opacity-0">
                     <button
                        onClick={() => setSelectedSub(null)}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-accent hover:text-blue-800 transition-colors cursor-pointer mb-6"
                     >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                        Back to Submissions
                     </button>

                     <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                        <div>
                           <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                              {selectedSub.assignmentId?.title || 'Assignment Submission'}
                           </h1>
                        </div>
                        <div className="flex items-center gap-3">
                           <span className={`px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusBadge(selectedSub.status)}`}>
                              {selectedSub.status || 'SUBMITTED'}
                           </span>
                           <div className="flex items-center gap-2 px-3.5 py-1 bg-white border border-slate-200 rounded-full shadow-sm text-xs font-semibold text-slate-700">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v8H6z" /></svg>
                              <span>{selectedSub.scoreGiven !== undefined ? `Graded: ${selectedSub.scoreGiven}` : 'Not graded'}</span>
                           </div>
                        </div>
                     </div>

                     <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 border-t border-slate-200/80 text-xs text-slate-600 font-medium">
                        <div className="flex items-center gap-2">
                           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                           <span>{selectedSub.assignmentId?.courseName || 'Course'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
                           <span>{selectedSub.assignmentId?.lessonName || 'Assignment'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                           <span>{formatDate(selectedSub.submittedAt)} at {formatTime(selectedSub.submittedAt)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Detail Content */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sub-reveal opacity-0">
                     {/* Left Column: Submission Details */}
                     <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl shadow-sm space-y-4">
                           <h3 className="text-lg font-bold text-slate-900">Submission Text</h3>
                           <div className="w-full bg-slate-50 border border-slate-200 p-5 min-h-[100px] rounded-xl">
                              <p className="text-sm text-slate-700 leading-relaxed font-normal">
                                 {selectedSub.submissionText || 'No text submitted'}
                              </p>
                           </div>
                        </div>

                        {selectedSub.submissionFile && (
                           <div className="bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl shadow-sm space-y-4">
                              <h3 className="text-lg font-bold text-slate-900">Attached File</h3>
                              <div className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
                                 <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-center text-accent">
                                       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                                    </div>
                                    <span className="text-sm font-semibold text-slate-800 truncate max-w-[200px] md:max-w-xs">
                                       {selectedSub.submissionFile?.split('/').pop() || 'submission_file'}
                                    </span>
                                 </div>
                                 <div className="flex items-center gap-2">
                                    <button
                                       onClick={() => window.open(`https://api.divyamfin.com/${selectedSub.submissionFile}`, '_blank')}
                                       className="px-3.5 py-1.5 bg-blue-50 border border-blue-200 text-accent hover:bg-accent hover:text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
                                    >
                                       View
                                    </button>
                                    <button
                                       onClick={() => handleDownload(`https://api.divyamfin.com/${selectedSub.submissionFile}`, selectedSub.submissionFile?.split('/').pop())}
                                       className="px-3.5 py-1.5 bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                                    >
                                       Download
                                    </button>
                                 </div>
                              </div>
                           </div>
                        )}

                        {selectedSub.assignmentId?.documentFile && (
                           <div className="bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl shadow-sm space-y-4">
                              <h3 className="text-lg font-bold text-slate-900">Assignment Brief</h3>
                              <div className="w-full bg-blue-50/50 border border-blue-200/80 p-4 rounded-xl flex items-center justify-between">
                                 <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-accent">
                                       <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                                    </div>
                                    <span className="text-sm font-semibold text-slate-800">Reference Document</span>
                                 </div>
                                 <button
                                    onClick={() => window.open(`https://api.divyamfin.com/${selectedSub.assignmentId.documentFile}`, '_blank')}
                                    className="px-4 py-2 bg-accent hover:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
                                 >
                                    Open Brief
                                 </button>
                              </div>
                           </div>
                        )}
                     </div>

                     {/* Right Column: Assignment Information */}
                     <div className="lg:col-span-5">
                        <div className="bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl shadow-sm space-y-6 sticky top-24">
                           <h3 className="text-lg font-bold text-slate-900">Submission Details</h3>

                           <div className="space-y-4 text-xs">
                              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                 <span className="text-slate-500 font-medium">Course:</span>
                                 <span className="text-slate-900 font-semibold">{selectedSub.assignmentId?.courseName || 'Unknown'}</span>
                              </div>
                              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                 <span className="text-slate-500 font-medium">Lesson:</span>
                                 <span className="text-slate-900 font-semibold">{selectedSub.assignmentId?.lessonName || 'Assignment'}</span>
                              </div>
                              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                 <span className="text-slate-500 font-medium">Status:</span>
                                 <span className="text-accent font-bold uppercase">{selectedSub.status || 'Submitted'}</span>
                              </div>
                              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                 <span className="text-slate-500 font-medium">Score:</span>
                                 <span className="text-slate-900 font-bold text-sm">
                                    {selectedSub.scoreGiven !== undefined ? (
                                       <>
                                          {selectedSub.scoreGiven} {selectedSub.assignmentId?.maxScore ? `/ ${selectedSub.assignmentId.maxScore}` : ''}
                                       </>
                                    ) : 'Not graded yet'}
                                 </span>
                              </div>
                              <div className="flex items-center justify-between">
                                 <span className="text-slate-500 font-medium">Submitted:</span>
                                 <span className="text-slate-900 font-semibold">
                                    {formatDate(selectedSub.submittedAt)}
                                 </span>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </main>
         </div>
      )
   }

   return (
      <div ref={containerRef} className="min-h-screen bg-slate-50 relative pb-16">
         <DashboardHeader />

         <main className="pt-24 pb-12 px-6 md:px-12">
            <div className="max-w-[1600px] mx-auto space-y-10">
               {/* Page Header */}
               <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 sub-reveal opacity-0">
                  <div className="space-y-2">
                     <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-accent text-xs font-semibold">
                        <span>Assignment Archive</span>
                     </div>
                     <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                        {t('assignmentArchive') || 'Assignment Archive'}
                     </h1>
                  </div>

                  <div className="relative group max-w-md w-full">
                     <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-accent transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                     </div>
                     <input
                        type="text"
                        placeholder={t('searchArchive') || 'Search submissions...'}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 py-2.5 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 outline-none rounded-xl transition-all"
                     />
                  </div>
               </div>

               {/* Submissions List */}
               <div className="space-y-4">
                  {loading && submissions.length === 0 ? (
                     <DashboardLoading />
                  ) : filteredSubmissions.length > 0 ? (
                     <div className="grid grid-cols-1 gap-4">
                        {filteredSubmissions.map((sub) => (
                           <div
                              key={sub._id}
                              onClick={() => setSelectedSub(sub)}
                              className="sub-reveal opacity-0 bg-white border border-slate-200/80 hover:border-blue-300 p-6 md:p-7 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group cursor-pointer"
                           >

                              <div className="flex flex-col gap-3 flex-1">
                                 <div className="flex items-center gap-3">
                                    <span className={`text-[10px] font-bold tracking-wider px-3 py-0.5 border rounded-full uppercase ${getStatusBadge(sub.status)}`}>
                                       {sub.status || 'SUBMITTED'}
                                    </span>
                                    <span className="text-xs text-slate-500 font-medium">{formatDate(sub.submittedAt)}</span>
                                 </div>

                                 <div className="space-y-1">
                                    <h2 className="text-lg md:text-xl font-bold text-slate-900 group-hover:text-accent transition-colors">
                                       {sub.assignmentId?.title || 'Assignment'}
                                    </h2>
                                    <p className="text-xs text-slate-500 font-medium">
                                       {sub.assignmentId?.courseName || 'General Assessment'}
                                    </p>
                                 </div>
                              </div>

                              <div className="flex items-center gap-8 self-end md:self-auto">
                                 {/* Score */}
                                 <div className="flex flex-col items-end gap-0.5">
                                    <span className="text-xs text-slate-500 font-semibold uppercase">{t('performance') || 'Score'}</span>
                                    <div className="flex items-baseline gap-1">
                                       <span className="text-2xl font-extrabold text-slate-900">{sub.scoreGiven !== undefined ? sub.scoreGiven : '--'}</span>
                                       {sub.assignmentId?.maxScore && (
                                          <span className="text-xs text-slate-500 font-medium">/ {sub.assignmentId.maxScore}</span>
                                       )}
                                    </div>
                                 </div>

                                 {/* Action */}
                                 <button className="px-5 py-2.5 bg-accent hover:bg-blue-800 text-white text-xs font-semibold rounded-xl transition-all shadow-sm cursor-pointer">
                                    {t('viewDetails') || 'View Details'}
                                 </button>
                              </div>

                           </div>
                        ))}
                     </div>
                  ) : (
                     <div className="py-24 flex flex-col items-center justify-center gap-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm sub-reveal opacity-0">
                        <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                        </div>
                        <div className="flex flex-col items-center gap-1 text-center">
                           <h3 className="text-base font-bold text-slate-700">No submissions recorded</h3>
                           <p className="text-xs text-slate-500">Your assignment submissions will appear here.</p>
                        </div>
                     </div>
                  )}
               </div>
            </div>
         </main>
      </div>
   )
}

export default MySubmissions
