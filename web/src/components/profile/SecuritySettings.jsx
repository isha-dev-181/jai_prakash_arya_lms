import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { changePassword, clearAuthError } from '../../redux/slices/authSlice'
import { useLanguage } from '../../context/LanguageContext'

const SecuritySettings = () => {
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { loading, error } = useSelector((state) => state.auth)

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [localError, setLocalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (error) dispatch(clearAuthError())
  }, [oldPassword, newPassword, confirmPassword])

  const resetForm = () => {
    setOldPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setLocalError('')
    setSuccessMessage('')
    dispatch(clearAuthError())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLocalError('')
    setSuccessMessage('')

    if (!oldPassword || !newPassword || !confirmPassword) {
      setLocalError('All password fields are required.')
      return
    }

    if (newPassword.length < 6) {
      setLocalError('New password must be at least 6 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      setLocalError('New password and confirm password do not match.')
      return
    }

    if (oldPassword === newPassword) {
      setLocalError('New password must be different from your current password.')
      return
    }

    try {
      const response = await dispatch(
        changePassword({ oldPassword, newPassword, confirmPassword })
      ).unwrap()
      setSuccessMessage(response?.message || 'Password updated successfully.')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setLocalError(err || 'Failed to change password.')
    }
  }

  const displayError = localError || error

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-end border-b border-slate-100 pb-4">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          {t('security') || 'Security'} <span className="text-slate-500 font-normal">Settings</span>
        </h2>
        <div className="flex flex-col items-end gap-1">
          {successMessage && (
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
              {successMessage}
            </span>
          )}
          {displayError && (
            <span className="text-xs text-red-600 font-semibold max-w-xs text-right">
              {displayError}
            </span>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 border border-slate-200/80 p-6 md:p-8 rounded-2xl relative overflow-hidden"
      >

        <div className="space-y-1.5">
          <label htmlFor="current-password" className="text-xs font-semibold text-slate-700">
            {t('currentPasswordLabel') || 'Current Password'}
          </label>
          <input
            id="current-password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="w-full bg-white border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all outline-none rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="new-password" className="text-xs font-semibold text-slate-700">
            {t('newPasswordLabel') || 'New Password'}
          </label>
          <input
            id="new-password"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-white border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all outline-none rounded-xl"
          />
        </div>

        <div className="col-span-1 md:col-span-2 space-y-1.5">
          <label htmlFor="confirm-password" className="text-xs font-semibold text-slate-700">
            {t('confirmPasswordLabel') || 'Confirm Password'}
          </label>
          <input
            id="confirm-password"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-white border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all outline-none rounded-xl"
          />
        </div>

        <div className="col-span-1 md:col-span-2 flex flex-col sm:flex-row gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-6 py-3 bg-accent hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider transition-all rounded-xl shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Updating...' : (t('updatePasswordBtn') || 'Update Password')}
          </button>
          <button
            type="button"
            onClick={resetForm}
            disabled={loading}
            className="flex-1 px-6 py-3 border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold uppercase tracking-wider transition-all rounded-xl cursor-pointer disabled:opacity-50"
          >
            {t('cancelBtn') || 'Cancel'}
          </button>
        </div>

      </form>

    </div>
  )
}

export default SecuritySettings