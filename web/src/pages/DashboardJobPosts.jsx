import React, { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { gsap } from 'gsap'
import { fetchMyJobs } from '../redux/slices/jobSlice'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardLoading from '../components/dashboard/DashboardLoading'
import JobPostCard from '../components/dashboard/JobPostCard'
import CreateJobModal from '../components/dashboard/CreateJobModal'
import { useLanguage } from '../context/LanguageContext'

const DashboardJobPosts = () => {
  const containerRef = useRef(null)
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { myJobs, loading, total } = useSelector((state) => state.jobs)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchMyJobs())
  }, [dispatch])

  useEffect(() => {
    if (loading) return

    const ctx = gsap.context(() => {
      gsap.fromTo('.job-dash-reveal',
        { y: 20, autoAlpha: 0 },
        { 
          y: 0, 
          autoAlpha: 1, 
          duration: 0.6, 
          ease: 'power2.out', 
          stagger: 0.1,
          delay: 0.1,
          overwrite: 'auto'
        }
      )
    }, containerRef)
    return () => ctx.revert()
  }, [loading, myJobs.length])

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 relative pb-20">
      <DashboardHeader />
      
      <main className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto space-y-10">
        {/* Page Header Area */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 job-dash-reveal">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-accent text-xs font-bold uppercase tracking-wider">
              <span>Recruitment Hub</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">{t('jobPostings') || 'Job Postings'}</h1>
            <p className="text-sm md:text-base text-slate-600">{t('manageJobOpps') || 'Manage and review your published job postings and candidate proposals.'}</p>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-accent hover:bg-accent/90 text-white px-6 py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm transition-all"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
            {t('createNewPost') || 'Create New Post'}
          </button>
        </div>

        {/* Stats Protocol */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 job-dash-reveal">
          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl flex flex-col gap-1 shadow-sm">
             <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('totalPostsLabel') || 'Total Posts'}</span>
             <span className="text-3xl font-extrabold text-slate-900">{total || myJobs?.length || 0}</span>
          </div>
          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl flex flex-col gap-1 shadow-sm">
             <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('activeLeadsLabel') || 'Active Leads'}</span>
             <span className="text-3xl font-extrabold text-slate-900">0</span>
          </div>
          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl flex flex-col gap-1 shadow-sm">
             <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('totalProposalsLabel') || 'Total Proposals'}</span>
             <span className="text-3xl font-extrabold text-slate-900">0</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 job-dash-reveal">
            <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider">{t('myPublications') || 'My Publications'}</h2>
            <div className="h-[1px] flex-1 bg-slate-200" />
          </div>

          {loading && myJobs.length === 0 ? (
            <DashboardLoading />
          ) : myJobs.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {myJobs.map((job) => (
                <div key={job._id} className="job-dash-reveal">
                  <JobPostCard job={job} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-24 flex flex-col items-center justify-center gap-4 border border-dashed border-slate-200 rounded-2xl bg-white job-dash-reveal text-center p-8">
              <div className="w-14 h-14 bg-blue-50 text-accent rounded-2xl flex items-center justify-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">No job postings found</h3>
                <p className="text-xs text-slate-500">You haven't posted any jobs or freelance gigs yet.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="mt-2 text-xs font-bold text-white bg-accent hover:bg-accent/90 px-6 py-2.5 rounded-xl transition-all shadow-sm"
              >
                Create your first post
              </button>
            </div>
          )}
        </div>
      </main>

      <CreateJobModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  )
}

export default DashboardJobPosts
