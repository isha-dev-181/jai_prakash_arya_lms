import React, { useState, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useSelector } from 'react-redux'
import { API_BASE } from '../../utils/apiBase'

const CreateTopicModal = ({ isOpen, onClose, onSubmit }) => {
  const modalRef = useRef(null)
  const overlayRef = useRef(null)
  const contentRef = useRef(null)
  
  const user = useSelector((state) => state.auth.user)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [selectedTags, setSelectedTags] = useState([])
  const [attachments, setAttachments] = useState([])
  
  const fileInputRef = useRef(null)
  
  const tags = ['Mindset', 'Feedback', 'PaidAds', 'SEO', 'ClientAcquisition', 'Operations', 'Troubleshooting']

  useEffect(() => {
    if (isOpen) {
      gsap.to(overlayRef.current, { opacity: 1, duration: 0.4, ease: 'power2.out' })
      gsap.fromTo(contentRef.current, 
        { scale: 0.95, y: 20, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.2)' }
      )
    }
  }, [isOpen])

  const handleClose = () => {
    gsap.to(contentRef.current, { scale: 0.95, y: 20, opacity: 0, duration: 0.3, ease: 'power2.in' })
    gsap.to(overlayRef.current, { autoAlpha: 0, duration: 0.4, ease: 'power2.in', onComplete: onClose })
  }

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag))
    } else if (selectedTags.length < 5) {
      setSelectedTags([...selectedTags, tag])
    }
  }

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim() || isSubmitting) return
    
    setIsSubmitting(true)
    try {
      const result = await onSubmit({
        title,
        content,
        tags: selectedTags,
        attachments
      })
      
      if (result) {
        setIsSubmitting(false)
        handleClose()
        // Reset form after closing
        setTimeout(() => {
          setTitle('')
          setContent('')
          setSelectedTags([])
          setAttachments([])
        }, 400)
      } else {
        setIsSubmitting(false)
      }
    } catch (error) {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  const userInitials = user?.fullName
    ? user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'ME';

  return (
    <div ref={modalRef} className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:p-8 overflow-y-auto py-20">
      {/* Backdrop Overlay */}
      <div 
        ref={overlayRef}
        onClick={handleClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm opacity-0 pointer-events-none"
      />
      
      {/* Modal Content container */}
      <div 
        ref={contentRef}
        className="relative w-full max-w-3xl max-h-[90vh] bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl opacity-0 flex flex-col"
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between p-5 md:px-8 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3.5">
            {user?.profilePicture && user.profilePicture !== 'default-profile.png' ? (
              <img
                src={user.profilePicture.startsWith('http') ? user.profilePicture : `${API_BASE}/uploads/profiles/${user.profilePicture}`}
                alt={user?.fullName || 'User'}
                className="w-10 h-10 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-xs font-bold shadow-sm">
                {userInitials}
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-900">{user?.fullName || 'Community Member'}</span>
              <span className="text-xs text-slate-500">Creating new discussion</span>
            </div>
          </div>
          <button 
            onClick={handleClose}
            className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Form Area */}
        <div className="flex-1 p-6 md:p-8 space-y-6 overflow-y-auto" data-lenis-prevent>
          {/* Section: Title Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Topic Title <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400 font-medium">{title.length}/100</span>
            </div>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value.substring(0, 100))}
              placeholder="e.g., How to structure commercial real estate loan proposals?"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-accent focus:bg-white transition-all font-medium"
            />
          </div>

          {/* Section: Content Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Discussion Details <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400 font-medium">{content.length}/2000</span>
            </div>
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value.substring(0, 2000))}
              placeholder="Describe your question, insight, or topic in detail..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-accent focus:bg-white transition-all min-h-[140px] resize-none font-normal leading-relaxed"
            />
          </div>

          {/* Section: Dynamic Tags Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Tags <span className="text-slate-400 font-normal normal-case">(Select up to 5)</span>
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              {tags.map((tag) => (
                <button 
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 border text-xs font-semibold rounded-xl transition-all ${
                    selectedTags.includes(tag) 
                      ? 'bg-accent border-accent text-white shadow-sm' 
                      : 'border-slate-200 text-slate-600 hover:border-accent/50 hover:text-accent bg-slate-50'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {/* Section: File Attachment */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Attachments <span className="text-slate-400 font-normal normal-case">(Optional)</span>
            </label>

            <input 
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                const newFiles = Array.from(e.target.files)
                setAttachments([...attachments, ...newFiles])
              }}
              multiple
              className="hidden"
            />

            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 bg-slate-50/60 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-slate-100/60 hover:border-accent/50 transition-all"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-accent bg-blue-50">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="text-xs font-bold text-slate-800">Click to upload files or drag and drop</span>
                <span className="text-[11px] text-slate-400">Images, PDFs, Documents (Max 10MB each)</span>
              </div>
            </div>

            {/* Selected Files List */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {attachments.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg">
                    <span className="text-xs font-medium text-accent truncate max-w-[180px]">{file.name}</span>
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAttachments(attachments.filter((_, i) => i !== idx))
                      }}
                      className="text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex-shrink-0 p-4 md:px-8 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
          <button 
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors rounded-xl"
          >
            Cancel
          </button>
          <button 
            type="button"
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim() || isSubmitting}
            className="bg-accent hover:bg-accent/90 text-white font-bold px-6 py-2.5 text-xs rounded-xl flex items-center gap-2 transition-all shadow-sm disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
            )}
            <span>{isSubmitting ? 'Publishing...' : 'Publish Topic'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CreateTopicModal;
