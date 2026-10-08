import React, { useState, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { createJob, updateJob } from '../../redux/slices/jobSlice'
import { useLanguage } from '../../context/LanguageContext'

const CustomSelect = ({ label, value, options, onChange, name, placeholder = "Select Option" }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedOption = options.find(opt => opt.value === value)

  return (
    <div className="space-y-1.5 relative" ref={dropdownRef}>
      <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{label}</label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm text-slate-900 flex items-center justify-between hover:bg-slate-100/80 transition-all outline-none focus:border-accent"
      >
        <span className={!selectedOption ? 'text-slate-400' : 'text-slate-900 font-medium'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg 
          width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" 
          className={`transition-transform duration-300 text-slate-500 ${isOpen ? 'rotate-180' : ''}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-full z-[100] mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto no-scrollbar">
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => {
                onChange({ target: { name, value: option.value } })
                setIsOpen(false)
              }}
              className={`px-4 py-3 text-sm cursor-pointer transition-all
                ${value === option.value ? 'bg-accent text-white font-bold' : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const CreateJobModal = ({ isOpen, onClose, editData = null }) => {
  const modalRef = useRef(null)
  const overlayRef = useRef(null)
  const contentRef = useRef(null)
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { loading } = useSelector((state) => state.jobs)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    experienceLevel: 'beginner',
    mode: 'full-time',
    locationType: 'remote',
    currency: 'USD',
    minBudget: 0,
    maxBudget: 0,
    durationValue: 1,
    durationUnit: 'months',
    skillsRequired: [],
    thumbnail: null
  })

  useEffect(() => {
    if (editData) {
      setFormData({
        title: editData.title || '',
        description: editData.description || '',
        category: editData.category || '',
        experienceLevel: editData.experienceLevel || 'beginner',
        mode: editData.mode || 'full-time',
        locationType: editData.location?.type || 'remote',
        currency: editData.budget?.currency || 'USD',
        minBudget: editData.budget?.min || 0,
        maxBudget: editData.budget?.max || 0,
        durationValue: editData.estimatedDuration?.value || 1,
        durationUnit: editData.estimatedDuration?.unit || 'months',
        skillsRequired: editData.skillsRequired || [],
        thumbnail: null
      })
    }
  }, [editData])

  const [currentSkill, setCurrentSkill] = useState('')

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      const ctx = gsap.context(() => {
        gsap.to(overlayRef.current, { opacity: 1, pointerEvents: 'auto', duration: 0.3 })
        gsap.fromTo(contentRef.current, 
          { y: 20, opacity: 0, scale: 0.98 },
          { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' }
        )
      }, modalRef)
      return () => ctx.revert()
    } else {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleClose = () => {
    gsap.to(overlayRef.current, { opacity: 0, pointerEvents: 'none', duration: 0.2 })
    gsap.to(contentRef.current, { 
      y: 10, 
      opacity: 0, 
      scale: 0.98, 
      duration: 0.2, 
      ease: 'power2.in',
      onComplete: onClose 
    })
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const addSkill = () => {
    if (currentSkill.trim() && !formData.skillsRequired.includes(currentSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skillsRequired: [...prev.skillsRequired, currentSkill.trim()]
      }))
      setCurrentSkill('')
    }
  }

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skillsRequired: prev.skillsRequired.filter(s => s !== skillToRemove)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const jobPayload = {
      title: formData.title,
      description: formData.description,
      category: formData.category || 'tech-website',
      experienceLevel: formData.experienceLevel,
      mode: formData.mode,
      location: {
        type: formData.locationType,
        address: {}
      },
      budget: {
        min: formData.currency === 'INR' ? 0 : Number(formData.minBudget),
        max: Number(formData.maxBudget),
        currency: formData.currency
      },
      estimatedDuration: {
        value: Number(formData.durationValue),
        unit: formData.durationUnit
      },
      skillsRequired: formData.skillsRequired
    }

    let resultAction;
    if (editData) {
      resultAction = await dispatch(updateJob({ id: editData._id, jobData: jobPayload }))
    } else {
      resultAction = await dispatch(createJob(jobPayload))
    }

    if (createJob.fulfilled.match(resultAction) || updateJob.fulfilled.match(resultAction)) {
      handleClose()
      if (!editData) {
        setFormData({
          title: '',
          description: '',
          category: '',
          experienceLevel: 'beginner',
          mode: 'full-time',
          locationType: 'remote',
          currency: 'USD',
          minBudget: 0,
          maxBudget: 0,
          durationValue: 1,
          durationUnit: 'months',
          skillsRequired: [],
          thumbnail: null
        })
      }
    }
  }

  if (!isOpen) return null

  return (
    <div ref={modalRef} className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8">
      <div 
        ref={overlayRef}
        onClick={handleClose}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm opacity-0 pointer-events-none"
      />
      
      <div 
        ref={contentRef}
        className="relative w-full max-w-3xl bg-white border border-slate-200 overflow-hidden shadow-2xl rounded-2xl opacity-0 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 md:p-8 border-b border-slate-100 shrink-0 bg-white">
           <div className="space-y-1">
              <h2 className="text-2xl font-bold text-slate-900">{editData ? (t('editJobPostTitle') || 'Edit Job Post') : (t('createJobPostTitle') || 'Create Job Post')}</h2>
              <p className="text-xs text-slate-500 font-medium">
                {editData ? (t('editJobPostDesc') || 'Update the details for this position') : (t('createJobPostDesc') || 'Fill in the details below to publish a new job opportunity')}
              </p>
           </div>
            <button 
              onClick={handleClose}
              className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
           </button>
        </div>

        {/* Form Area */}
        <form 
          onSubmit={handleSubmit} 
          className="p-6 md:p-8 space-y-6 overflow-y-auto no-scrollbar flex-1 min-h-0 bg-white"
          data-lenis-prevent
        >
           {/* Basic Info */}
           <div className="space-y-4">
              <div className="space-y-1.5">
                 <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{t('jobTitleLabel') || 'Job Title *'}</label>
                 <input 
                   name="title"
                   required
                   value={formData.title}
                   onChange={handleChange}
                   placeholder={t('jobTitlePlaceholder') || 'e.g. Senior Frontend Developer'}
                   className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm text-slate-900 focus:border-accent outline-none transition-all placeholder:text-slate-400"
                 />
              </div>

              <div className="space-y-1.5">
                 <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{t('jobDescriptionLabel') || 'Job Description *'}</label>
                 <textarea 
                   name="description"
                   required
                   value={formData.description}
                   onChange={handleChange}
                   placeholder={t('jobDescriptionPlaceholder') || 'Describe the role, responsibilities, and qualifications...'}
                   className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm text-slate-900 focus:border-accent outline-none transition-all min-h-[120px] resize-none placeholder:text-slate-400"
                 />
              </div>
           </div>

           {/* Job Details Grid */}
           <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold text-slate-900 tracking-wider uppercase border-b border-slate-100 pb-2">{t('jobDetailsHeader') || 'Role Details'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <CustomSelect 
                   label="Category *"
                   name="category"
                   value={formData.category}
                   onChange={handleChange}
                   placeholder="Select Category"
                   options={[
                     { value: 'design-branding', label: 'Design & Branding' },
                     { value: 'content-copywriting', label: 'Content & Copywriting' },
                     { value: 'video-audio', label: 'Video & Audio' },
                     { value: 'marketing-growth', label: 'Marketing & Growth' },
                     { value: 'tech-website', label: 'Tech & Website' },
                     { value: 'sales-client-work', label: 'Sales & Client Work' },
                   ]}
                 />

                 <CustomSelect 
                   label={t('experienceLevelLabel') || 'Experience Level'}
                   name="experienceLevel"
                   value={formData.experienceLevel}
                   onChange={handleChange}
                   options={[
                     { value: 'beginner', label: 'Beginner' },
                     { value: 'intermediate', label: 'Intermediate' },
                     { value: 'expert', label: 'Expert' },
                   ]}
                 />

                 <CustomSelect 
                   label={t('jobModeLabel') || 'Work Mode'}
                   name="mode"
                   value={formData.mode}
                   onChange={handleChange}
                   options={[
                     { value: 'full-time', label: 'Full-time' },
                     { value: 'part-time', label: 'Part-time' },
                     { value: 'contract', label: 'Contract' },
                   ]}
                 />

                 <CustomSelect 
                   label={t('locationTypeLabel') || 'Location Type'}
                   name="locationType"
                   value={formData.locationType}
                   onChange={handleChange}
                   options={[
                     { value: 'remote', label: 'Remote' },
                     { value: 'on-site', label: 'On-site' },
                     { value: 'hybrid', label: 'Hybrid' },
                   ]}
                 />

                 <div className="md:col-span-2">
                   <CustomSelect 
                     label={t('currencyLabel') || 'Currency'}
                     name="currency"
                     value={formData.currency}
                     onChange={handleChange}
                     options={[
                       { value: 'USD', label: 'USD ($)' },
                       { value: 'INR', label: 'INR (₹)' },
                       { value: 'EUR', label: 'EUR (€)' },
                       { value: 'LPA', label: 'LPA (Lakhs Per Annum)' },
                     ]}
                   />
                 </div>
              </div>
           </div>

           {/* Budget Range */}
           <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold text-slate-900 tracking-wider uppercase border-b border-slate-100 pb-2">
                {formData.currency === 'INR' ? (t('budgetDetailsHeader') || 'Budget (INR)') : (t('budgetRangeHeader') || 'Budget Range')}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {formData.currency === 'INR' ? (
                   <div className="space-y-2 md:col-span-2">
                     <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                       Budget in LPA (Lakhs Per Annum)
                     </label>
                     <input 
                       type="number"
                       name="maxBudget"
                       value={formData.maxBudget}
                       onChange={handleChange}
                       placeholder="e.g. 12"
                       className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm text-slate-900 focus:border-accent outline-none placeholder:text-slate-400"
                     />
                   </div>
                 ) : (
                   <>
                     <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{t('minBudgetLabel') || 'Minimum Budget'}</label>
                        <input 
                          type="number"
                          name="minBudget"
                          value={formData.minBudget}
                          onChange={handleChange}
                          className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm text-slate-900 focus:border-accent outline-none"
                        />
                     </div>
                     <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{t('maxBudgetLabel') || 'Maximum Budget'}</label>
                        <input 
                          type="number"
                          name="maxBudget"
                          value={formData.maxBudget}
                          onChange={handleChange}
                          className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm text-slate-900 focus:border-accent outline-none"
                        />
                     </div>
                   </>
                 )}
              </div>
           </div>

           {/* Duration */}
           <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold text-slate-900 tracking-wider uppercase border-b border-slate-100 pb-2">{t('durationHeader') || 'Estimated Duration'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{t('durationValueLabel') || 'Duration Value'}</label>
                    <input 
                      type="number"
                      name="durationValue"
                      value={formData.durationValue}
                      onChange={handleChange}
                      placeholder="e.g. 1"
                      className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm text-slate-900 focus:border-accent outline-none"
                    />
                 </div>
                 <CustomSelect 
                   label={t('durationUnitLabel') || 'Duration Unit'}
                   name="durationUnit"
                   value={formData.durationUnit}
                   onChange={handleChange}
                   options={[
                     { value: 'hours', label: 'Hours' },
                     { value: 'days', label: 'Days' },
                     { value: 'weeks', label: 'Weeks' },
                     { value: 'months', label: 'Months' },
                   ]}
                 />
              </div>
           </div>

           {/* Skills */}
           <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold text-slate-900 tracking-wider uppercase border-b border-slate-100 pb-2">{t('requiredSkillsHeader') || 'Required Skills'}</h3>
              <div className="flex gap-3">
                 <input 
                   value={currentSkill}
                   onChange={(e) => setCurrentSkill(e.target.value)}
                   placeholder={t('addSkillPlaceholder') || 'e.g. React, Node.js'}
                   className="flex-1 bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-sm text-slate-900 focus:border-accent outline-none placeholder:text-slate-400"
                   onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                 />
                 <button 
                   type="button"
                   onClick={addSkill}
                   className="bg-accent hover:bg-accent/90 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wide transition-all shadow-sm"
                 >
                    {t('addSkillBtn') || 'Add'}
                 </button>
              </div>
              <div className="flex flex-wrap gap-2">
                 {formData.skillsRequired.map(skill => (
                   <div key={skill} className="bg-blue-50 border border-blue-200/80 px-3 py-1.5 rounded-lg flex items-center gap-2">
                      <span className="text-xs text-accent font-semibold">#{skill}</span>
                      <button onClick={() => removeSkill(skill)} className="text-slate-400 hover:text-red-600 transition-colors">
                         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                      </button>
                   </div>
                 ))}
              </div>
           </div>
        </form>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0 bg-slate-50">
            <button 
              type="button"
              onClick={handleClose}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 py-3 px-5 rounded-xl border border-slate-200 bg-white transition-all"
            >
               {t('cancelBtn') || 'Cancel'}
            </button>
           <button 
             onClick={handleSubmit}
             disabled={loading}
             className="bg-accent hover:bg-accent/90 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm disabled:opacity-50"
           >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
              )}
              {loading ? (editData ? t('updatingJob') : t('creatingJob')) : (editData ? (t('updateJobBtn') || 'Update Post') : (t('createJobBtn') || 'Create Post'))}
           </button>
        </div>
      </div>
    </div>
  )
}

export default CreateJobModal
