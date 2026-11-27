import React, { useRef, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { updateUserProfile, deleteDocument, deleteEducation } from '../../redux/slices/profileSlice'
import ConfirmModal from './ConfirmModal'
import EducationFormModal from './EducationFormModal'
import { useLanguage } from '../../context/LanguageContext'

const AcademicInfo = () => {
  const fileInputRef = useRef(null)
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { user, updateLoading } = useSelector((state) => state.profile)
  const education = user?.education || []
  const documentation = user?.documentation || []

  // Modal State
  const [modal, setModal] = useState({
    isOpen: false,
    type: null, // 'doc' or 'edu'
    id: null,
    title: '',
    message: ''
  })
  const [educationModalOpen, setEducationModalOpen] = useState(false)

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const formData = new FormData()
      formData.append('documentation', file)
      
      try {
        await dispatch(updateUserProfile(formData)).unwrap()
      } catch (err) {
        alert(`Upload failed: ${err}`)
      }
    }
  }

  const openDeleteModal = (type, id, name) => {
    setModal({
      isOpen: true,
      type,
      id,
      title: `Remove ${type === 'doc' ? 'Document' : 'Education'}?`,
      message: `Are you certain you wish to purge "${name}" from your permanent record? This action cannot be undone.`
    })
  }

  const handleConfirmDelete = async () => {
    const { type, id } = modal
    try {
      if (type === 'doc') {
        await dispatch(deleteDocument(id)).unwrap()
      } else {
        await dispatch(deleteEducation(id)).unwrap()
      }
      setModal({ ...modal, isOpen: false })
    } catch (err) {
      alert(`Deletion failed: ${err}`)
    }
  }

  const buildEducationPayload = (entries) =>
    entries.map(({ _id, institution, degree, fieldOfStudy, startDate, endDate }) => ({
      ...(_id && { _id }),
      institution,
      degree,
      fieldOfStudy,
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    }))

  const handleAddEducation = async (newEntry) => {
    try {
      const nextEducation = [...buildEducationPayload(education), newEntry]
      await dispatch(updateUserProfile({ education: nextEducation })).unwrap()
      setEducationModalOpen(false)
    } catch (err) {
      const msg = typeof err === 'string' ? err : 'Failed to add education. Try logging in again.'
      alert(msg)
    }
  }

  return (
    <div className="space-y-12">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange}
        accept=".pdf,.jpg,.jpeg,.png"
      />

      <ConfirmModal 
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        onConfirm={handleConfirmDelete}
        title={modal.title}
        message={modal.message}
        confirmText="Confirm Deletion"
        loading={updateLoading}
      />

      <EducationFormModal
        isOpen={educationModalOpen}
        onClose={() => setEducationModalOpen(false)}
        onSave={handleAddEducation}
        loading={updateLoading}
      />
      
      {/* -------------------- EDUCATION HISTORY -------------------- */}
      <div className="space-y-6">
         <div className="flex justify-between items-end border-b border-slate-100 pb-4">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
               <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M12 2L2 7l10 5l10-5l-10-5z M2 17l10 5l10-5 M2 12l10 5l10-5" /></svg>
               {t('academic') || 'Education'} <span className="text-slate-500 font-normal">History</span>
            </h2>
            <button className="px-4 py-2 border border-slate-200 text-xs text-slate-700 font-semibold hover:bg-slate-100 transition-all rounded-xl cursor-pointer">{t('viewAll') || 'View All'}</button>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {education.length > 0 ? (
               education.map((edu, index) => (
                  <div key={edu._id || index} className="p-6 border border-slate-200/80 bg-slate-50 rounded-2xl flex flex-col items-start space-y-3 group relative overflow-hidden shadow-sm">
                     <div className="space-y-1 relative z-10 w-full">
                        <div className="flex justify-between items-start">
                           <p className="text-xs text-accent font-bold uppercase tracking-wider">{edu.degree || 'Degree'}</p>
                           <p className="text-xs text-slate-500 font-medium">
                              {edu.startDate ? new Date(edu.startDate).getFullYear() : 'N/A'} — {edu.endDate ? new Date(edu.endDate).getFullYear() : 'Present'}
                           </p>
                        </div>
                        <h4 className="text-lg font-bold text-slate-900">{edu.institution || 'Institution Name'}</h4>
                        <p className="text-xs text-slate-600 font-medium pt-2 border-t border-slate-200/80 mt-3">Field of Study: {edu.fieldOfStudy || 'General'}</p>
                     </div>
                     
                     <button 
                        onClick={() => openDeleteModal('edu', edu._id, edu.institution)}
                        className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-all p-2 hover:text-red-600 text-slate-400 cursor-pointer"
                     >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                     </button>
                  </div>
               ))
            ) : (
               <div className="p-8 border border-slate-200 bg-slate-50 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 group">
                  <div className="w-11 h-11 rounded-full border border-dashed border-slate-300 flex items-center justify-center opacity-60 text-slate-400">
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-5-4.5-5-4.5s-3 2.9-5 4.5s-3 3.5-3 5.5a7 7 0 0 0 7 7z" /></svg>
                  </div>
                  <div className="space-y-0.5">
                     <p className="text-sm font-semibold text-slate-700">{t('noHistoryRecorded') || 'No History Recorded'}</p>
                     <p className="text-xs text-slate-400">{t('addEducationDetails') || 'Add your education details'}</p>
                  </div>
               </div>
            )}
            
            <button
               type="button"
               onClick={() => setEducationModalOpen(true)}
               disabled={updateLoading}
               className="p-6 border-2 border-dashed border-slate-200 hover:border-accent bg-slate-50/50 hover:bg-blue-50/30 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 cursor-pointer transition-all min-h-[140px] disabled:opacity-50"
            >
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-accent"><path d="M12 5v14M5 12h14" /></svg>
               <p className="text-xs text-accent font-bold uppercase tracking-wider">{t('addEducation') || 'Add Education'}</p>
            </button>
         </div>
      </div>

      {/* -------------------- DOCUMENT VAULT -------------------- */}
      <div className="pt-6 border-t border-slate-100">
         <div className="flex justify-between items-end border-b border-slate-100 pb-4">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
               <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
               My <span className="text-slate-500 font-normal">{t('myDocuments') || 'Documents'}</span>
            </h2>
            <button 
               onClick={handleUploadClick}
               disabled={updateLoading}
               className="px-6 py-2.5 bg-accent hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider transition-all rounded-xl shadow-sm disabled:opacity-50 cursor-pointer"
            >
               {updateLoading ? 'Uploading...' : (t('uploadFile') || 'Upload File')}
            </button>
         </div>

         {/* Document List */}
         <div className="mt-6 space-y-3">
            {documentation.length > 0 ? (
               <div className="grid grid-cols-1 gap-3">
                  {documentation.map((doc, index) => (
                     <div key={doc._id || index} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center group hover:border-blue-300 transition-all shadow-sm">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-center">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent">
                                 <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                 <polyline points="14 2 14 8 20 8" />
                              </svg>
                           </div>
                           <div>
                              <p className="text-xs text-slate-900 font-bold uppercase tracking-wider truncate max-w-[240px]">{doc.name || 'Untitled Document'}</p>
                              <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-0.5 font-medium">Verified Document</p>
                           </div>
                        </div>
                        <div className="flex gap-2">
                           {doc.Doc && (
                              <a 
                                 href={`https://api.divyamfin.com/uploads/${doc.Doc}`} 
                                 target="_blank" 
                                 rel="noreferrer"
                                 className="p-2.5 bg-blue-50 border border-blue-200 text-accent hover:bg-accent hover:text-white transition-all rounded-lg"
                                 title="View Document"
                              >
                                 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              </a>
                           )}
                           <button 
                              onClick={() => openDeleteModal('doc', doc._id, doc.name)}
                              className="p-2.5 bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition-all rounded-lg cursor-pointer"
                              title="Remove Asset"
                           >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                           </button>
                        </div>
                     </div>
                  ))}
               </div>
            ) : (
               <div 
                  onClick={handleUploadClick}
                  className={`p-10 border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-blue-50/30 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 group transition-all duration-300 cursor-pointer ${updateLoading ? 'opacity-50 pointer-events-none' : ''}`}
               >
                  <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-full flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                     <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12M12 3l-4 4M12 3l4 4M5 20h14"/></svg>
                  </div>
                  <p className="text-xs text-slate-600 font-normal max-w-xs mx-auto">Your document vault is empty. Upload certificates for verification.</p>
               </div>
            )}
         </div>
      </div>

    </div>
  )
}

export default AcademicInfo
