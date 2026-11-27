import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

const emptyForm = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startDate: '',
  endDate: '',
}

const EducationFormModal = ({ isOpen, onClose, onSave, loading = false }) => {
  const [form, setForm] = useState(emptyForm)
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setForm(emptyForm)
      setLocalError('')
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setLocalError('')

    if (!form.institution.trim()) {
      setLocalError('Institution is required.')
      return
    }
    if (!form.degree.trim()) {
      setLocalError('Degree is required.')
      return
    }
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setLocalError('End date cannot be before start date.')
      return
    }

    onSave({
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      fieldOfStudy: form.fieldOfStudy.trim(),
      ...(form.startDate && { startDate: form.startDate }),
      ...(form.endDate && { endDate: form.endDate }),
    })
  }

  return createPortal(
    <div className="fixed inset-0 z-[20000] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 backdrop-blur-sm bg-slate-900/60 animate-in fade-in duration-300"
        onClick={onClose}
        aria-hidden
      />

      <div className="w-full max-w-lg bg-white border border-slate-200 p-6 md:p-8 relative rounded-2xl shadow-2xl animate-in zoom-in-95 duration-300">
        <h3 className="text-xl font-bold text-slate-900 mb-1">Add Education</h3>
        <p className="text-xs text-slate-500 mb-6">Add a school, degree, or certification to your profile.</p>

        {localError && (
          <p className="text-xs text-red-600 font-semibold mb-4">{localError}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="edu-institution" className="text-xs font-semibold text-slate-700">Institution *</label>
            <input
              id="edu-institution"
              name="institution"
              type="text"
              value={form.institution}
              onChange={handleChange}
              className="w-full bg-white border border-slate-200 p-3 text-sm rounded-xl outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              placeholder="University or school name"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="edu-degree" className="text-xs font-semibold text-slate-700">Degree *</label>
              <input
                id="edu-degree"
                name="degree"
                type="text"
                value={form.degree}
                onChange={handleChange}
                className="w-full bg-white border border-slate-200 p-3 text-sm rounded-xl outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                placeholder="B.Sc, MBA, etc."
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edu-field" className="text-xs font-semibold text-slate-700">Field of study</label>
              <input
                id="edu-field"
                name="fieldOfStudy"
                type="text"
                value={form.fieldOfStudy}
                onChange={handleChange}
                className="w-full bg-white border border-slate-200 p-3 text-sm rounded-xl outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                placeholder="Finance, CS, etc."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="edu-start" className="text-xs font-semibold text-slate-700">Start date</label>
              <input
                id="edu-start"
                name="startDate"
                type="date"
                value={form.startDate}
                onChange={handleChange}
                className="w-full bg-white border border-slate-200 p-3 text-sm rounded-xl outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edu-end" className="text-xs font-semibold text-slate-700">End date</label>
              <input
                id="edu-end"
                name="endDate"
                type="date"
                value={form.endDate}
                onChange={handleChange}
                className="w-full bg-white border border-slate-200 p-3 text-sm rounded-xl outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-accent hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save education'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 border border-slate-300 text-slate-700 text-xs font-semibold uppercase tracking-wider rounded-xl hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}

export default EducationFormModal