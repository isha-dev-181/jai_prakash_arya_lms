import React from 'react'
import { useNavigate } from 'react-router-dom'

const JobPostCard = ({ job }) => {
  const navigate = useNavigate()

  const getInitials = (name) => {
    if (!name) return '??'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
  }

  const formatBudget = (budget) => {
    if (!budget) return 'N/A'
    const { min, max, currency } = budget
    
    if (currency === 'LPA') {
      return `${min} - ${max} LPA`
    }

    const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency
    return `${symbol}${min} - ${symbol}${max}`
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 hover:shadow-md hover:border-accent/40 transition-all group h-full flex flex-col justify-between">
      <div className="space-y-5">
        {/* Top Info */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-accent text-xs font-bold shrink-0">
              {getInitials(job.createdBy?.fullName)}
            </div>
            <div>
              <span className="text-[11px] font-bold text-accent tracking-wider uppercase block">
                {job.category?.replace('-', ' ')}
              </span>
              <span className="text-sm font-semibold text-slate-900">
                {job.createdBy?.fullName || 'Anonymous'}
              </span>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
            job.isAdminApproved 
              ? 'border border-emerald-200 text-emerald-700 bg-emerald-50' 
              : 'border border-amber-200 text-amber-700 bg-amber-50'
          }`}>
            {job.isAdminApproved ? 'Approved' : 'Pending'}
          </div>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <h3 className="text-lg md:text-xl font-bold text-slate-900 group-hover:text-accent transition-colors line-clamp-2">
            {job.title}
          </h3>
          <p className="text-xs md:text-sm text-slate-600 line-clamp-3 leading-relaxed">
            {job.description}
          </p>
        </div>

        {/* Skills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {job.skillsRequired?.map(skill => (
            <span key={skill} className="px-2.5 py-1 bg-slate-100 border border-slate-200/60 rounded-lg text-xs font-medium text-slate-700">
              #{skill}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100 mt-6">
        <div className="flex items-center gap-6">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Budget</span>
            <span className="text-xs font-bold text-slate-900">{formatBudget(job.budget)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Duration</span>
            <span className="text-xs font-bold text-slate-900">{job.estimatedDuration?.value} {job.estimatedDuration?.unit || 'months'}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Mode</span>
            <span className="text-xs font-bold text-slate-900 capitalize">{job.mode}</span>
          </div>
        </div>

        <button 
          onClick={() => navigate(`/dashboard/job/${job._id}`)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent/80 transition-colors"
        >
          View Details
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
      </div>
    </div>
  )
}

export default JobPostCard
