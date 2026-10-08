import React from 'react'
import { useLanguage } from '../../context/LanguageContext'

const SecuritySettings = () => {
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      
      {/* -------------------- SECURITY HEADER -------------------- */}
      <div className="flex justify-between items-end border-b border-slate-100 pb-4">
         <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            {t('security') || 'Security'} <span className="text-slate-500 font-normal">Settings</span>
         </h2>
      </div>

      {/* -------------------- CREDENTIAL ROTATION -------------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 border border-slate-200/80 p-6 md:p-8 rounded-2xl relative overflow-hidden">
         
         <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
               {t('currentPasswordLabel') || 'Current Password'}
            </label>
            <input 
              type="password" placeholder="••••••••"
              className="w-full bg-white border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all outline-none rounded-xl"
            />
         </div>

         <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
               {t('newPasswordLabel') || 'New Password'}
            </label>
            <input 
              type="password" placeholder="••••••••"
              className="w-full bg-white border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all outline-none rounded-xl"
            />
         </div>

         <div className="col-span-1 md:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
               {t('confirmPasswordLabel') || 'Confirm Password'}
            </label>
            <input 
              type="password" placeholder="••••••••"
              className="w-full bg-white border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all outline-none rounded-xl"
            />
         </div>

         <div className="col-span-1 md:col-span-2 flex flex-col sm:flex-row gap-3 pt-4">
            <button className="flex-1 px-6 py-3 bg-accent hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider transition-all rounded-xl shadow-sm cursor-pointer">{t('updatePasswordBtn') || 'Update Password'}</button>
            <button className="flex-1 px-6 py-3 border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold uppercase tracking-wider transition-all rounded-xl cursor-pointer">{t('cancelBtn') || 'Cancel'}</button>
         </div>

      </div>

    </div>
  )
}

export default SecuritySettings
