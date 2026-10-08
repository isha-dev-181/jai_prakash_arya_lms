import React, { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchJobById, clearCurrentJob } from '../redux/slices/jobSlice'
import { gsap } from 'gsap'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import CreateJobModal from '../components/dashboard/CreateJobModal'

const JobDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentJob, loading } = useSelector((state) => state.jobs)
  const { user } = useSelector((state) => state.auth)
  const containerRef = useRef(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  useEffect(() => {
    dispatch(fetchJobById(id))
    return () => dispatch(clearCurrentJob())
  }, [id, dispatch])

  useEffect(() => {
    if (currentJob && !loading) {
      const ctx = gsap.context(() => {
        gsap.from('.job-detail-reveal', {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out'
        })
      }, containerRef)
      return () => ctx.revert()
    }
  }, [currentJob, loading])

  if (loading || !currentJob) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-3 border-accent/20 border-t-accent rounded-full animate-spin" />
      </div>
    )
  }

  const formatBudget = (budget) => {
    if (!budget) return 'N/A'
    const { min, max, currency } = budget
    if (currency === 'LPA') return `${min} - ${max} LPA`
    const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency
    return `${symbol}${min} - ${symbol}${max}`
  }

  const isOwner = user?._id === currentJob?.createdBy?._id

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 pb-20">
      <DashboardHeader />

      <main className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto space-y-8">
        {/* Back Button */}
        <div>
          <button 
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-accent transition-colors job-detail-reveal"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            <span>Back to Job Postings</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm space-y-6 job-detail-reveal">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 bg-blue-50 border border-blue-200/80 text-accent text-xs font-bold uppercase tracking-wider rounded-lg">
                  {currentJob.category?.replace('-', ' ')}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  currentJob.isAdminApproved 
                    ? 'border border-emerald-200 text-emerald-700 bg-emerald-50' 
                    : 'border border-amber-200 text-amber-700 bg-amber-50'
                }`}>
                  {currentJob.isAdminApproved ? 'Approved' : 'Pending Approval'}
                </span>
              </div>

              <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {currentJob.title}
              </h1>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100 text-xs text-slate-500">
                 <span>Posted by <strong className="text-slate-900 font-semibold">{currentJob.createdBy?.fullName || 'Anonymous'}</strong></span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm space-y-4 job-detail-reveal">
              <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-3">
                Job Description
              </h3>
              <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                {currentJob.description}
              </div>
            </div>

            {/* Required Skills */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm space-y-4 job-detail-reveal">
               <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-3">
                 Required Skill Set
               </h3>
               
               <div className="flex flex-wrap gap-2 pt-1">
                 {currentJob.skillsRequired?.map((skill, index) => (
                   <span 
                     key={index}
                     className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                   >
                     #{skill}
                   </span>
                 ))}
               </div>
            </div>
          </div>

          {/* Sidebar Summary */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6 job-detail-reveal">
              <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-3">
                Job Summary
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50">
                  <span className="text-slate-500 font-medium">Budget</span>
                  <span className="font-bold text-slate-900">{formatBudget(currentJob.budget)}</span>
                </div>

                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50">
                  <span className="text-slate-500 font-medium">Experience Level</span>
                  <span className="font-bold text-slate-900 capitalize">{currentJob.experienceLevel || 'Intermediate'}</span>
                </div>

                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50">
                  <span className="text-slate-500 font-medium">Job Type</span>
                  <span className="font-bold text-slate-900 capitalize">{currentJob.mode}</span>
                </div>

                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50">
                  <span className="text-slate-500 font-medium">Estimated Duration</span>
                  <span className="font-bold text-slate-900">{currentJob.estimatedDuration?.value} {currentJob.estimatedDuration?.unit || 'months'}</span>
                </div>

                <div className="flex items-center justify-between text-xs py-2 border-b border-slate-50">
                  <span className="text-slate-500 font-medium">Location</span>
                  <span className="font-bold text-slate-900 capitalize">{currentJob.location?.type || 'Remote'}</span>
                </div>

                <div className="flex items-center justify-between text-xs py-2">
                  <span className="text-slate-500 font-medium">Category</span>
                  <span className="font-bold text-slate-900 capitalize">{currentJob.category?.replace('-', ' ')}</span>
                </div>
              </div>

              <div className="pt-2">
                {isOwner ? (
                  <button 
                    onClick={() => setIsEditModalOpen(true)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    Edit Job Post
                  </button>
                ) : (
                  <button className="w-full bg-accent hover:bg-accent/90 text-white py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm transition-all">
                    Apply for this position
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <CreateJobModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        editData={currentJob}
      />
    </div>
  )
}

export default JobDetail
