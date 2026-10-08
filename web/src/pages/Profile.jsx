import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { gsap } from 'gsap'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import ProfileSidebar from '../components/profile/ProfileSidebar'
import ProfileForm from '../components/profile/ProfileForm'
import ProfileSkills from '../components/profile/ProfileSkills'
import SecuritySettings from '../components/profile/SecuritySettings'
import ProfileTabs from '../components/profile/ProfileTabs'
import AcademicInfo from '../components/profile/AcademicInfo'
import { fetchUserProfile } from '../redux/slices/profileSlice'
import { useLanguage } from '../context/LanguageContext'

const Profile = () => {
  const [activeTab, setActiveTab] = useState('profile')
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { user, loading, error } = useSelector((state) => state.profile)

   // Map MBTI codes to readable archetype names and descriptions
   const archetypes = {
      INTJ: { name: 'Architect', desc: 'Imaginative and strategic thinkers, with a plan for everything.' },
      INTP: { name: 'Logician', desc: 'Innovative inventors with an unquenchable thirst for knowledge.' },
      ENTJ: { name: 'Commander', desc: 'Bold, imaginative and strong-willed leaders, always finding a way – or making one.' },
      ENTP: { name: 'Debater', desc: 'Smart and curious thinkers who cannot resist an intellectual challenge.' },
      INFJ: { name: 'Advocate', desc: 'Quiet and mystical, yet very inspiring and tireless idealists.' },
      INFP: { name: 'Mediator', desc: 'Poetic, kind and altruistic people, always eager to help a good cause.' },
      ENFJ: { name: 'Protagonist', desc: 'Charismatic and inspiring leaders, able to mesmerize their listeners.' },
      ENFP: { name: 'Campaigner', desc: 'Enthusiastic, creative and sociable free spirits, who can always find a reason to smile.' },
      ISTJ: { name: 'Logistician', desc: 'Practical and fact-minded individuals, whose reliability cannot be doubted.' },
      ISFJ: { name: 'Defender', desc: 'Very dedicated and warm protectors, always ready to defend their loved ones.' },
      ESTJ: { name: 'Executive', desc: 'Excellent administrators, unsurpassed at managing things – or people.' },
      ESFJ: { name: 'Consul', desc: 'Extraordinarily caring, social and popular people, always eager to help.' },
      ISTP: { name: 'Virtuoso', desc: 'Bold and practical experimenters, masters of all kinds of tools.' },
      ISFP: { name: 'Adventurer', desc: 'Flexible and charming artists, always ready to explore and experience something new.' },
      ESTP: { name: 'Entrepreneur', desc: 'Smart, energetic and very perceptive people, who truly enjoy living on the edge.' },
      ESFP: { name: 'Entertainer', desc: 'Spontaneous, energetic and enthusiastic people – life is never boring around them.' },
   }

   const archeCode = user?.personality?.resultType || user?.archetype || 'ENFP'
   const arche = archetypes[archeCode] || { name: archeCode, desc: 'Unique personality profile with distinct traits and perspectives.' }

  useEffect(() => {
    dispatch(fetchUserProfile())
  }, [dispatch])

  useEffect(() => {
    window.scrollTo(0, 0)
    
    gsap.fromTo('.bento-panel', 
      { scale: 0.98, opacity: 0, y: 10 },
      { 
        scale: 1, 
        opacity: 1, 
        y: 0,
        duration: 1.2, 
        stagger: 0.05, 
        ease: 'expo.out', 
        delay: 0.1 
      }
    )
  }, [activeTab])

  return (
    <div className="min-h-screen bg-slate-50 relative pb-16">
      <DashboardHeader />
      
      <main className="pt-24 px-4 md:px-8 pb-4">
         <div className="mx-auto w-full max-w-[1600px]">
            {loading ? (
               <div className="h-[60vh] flex items-center justify-center">
                  <div className="flex flex-col items-center gap-4">
                     <div className="w-12 h-12 border-4 border-blue-100 border-t-accent rounded-full animate-spin" />
                     <p className="text-xs font-semibold text-accent uppercase tracking-wider">Loading Profile...</p>
                  </div>
               </div>
            ) : error ? (
               <div className="h-[60vh] flex items-center justify-center">
                  <div className="bg-red-50 border border-red-200 p-8 text-center space-y-4 max-w-md rounded-2xl shadow-sm">
                     <p className="text-xs text-red-600 font-bold uppercase tracking-wider">Connection Error</p>
                     <p className="text-base text-red-700 font-medium">{error}</p>
                     <button 
                        onClick={() => dispatch(fetchUserProfile())}
                        className="px-6 py-2.5 bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 transition-all rounded-xl"
                     >
                        Retry
                     </button>
                  </div>
               </div>
            ) : (
               /* -------------------- GRID SYSTEM -------------------- */
               <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start relative">
                  
                  {/* [PANEL A]: LEADERBOARD & IDENTITY (Col 1-3) */}
                  <div className="md:col-span-3 space-y-6 md:sticky md:top-24 h-fit">
                     <div className="bento-panel bg-white border border-slate-200/80 p-8 relative overflow-hidden group rounded-2xl shadow-sm">
                        <ProfileSidebar compact={true} />
                     </div>
                     
                     {/* Leaderboard Section */}
                     {user?.leaderboard && (
                        <div className="bento-panel bg-white border border-blue-200/80 p-7 space-y-6 rounded-2xl relative overflow-hidden shadow-sm">
                           <div className="flex justify-between items-center">
                              <p className="text-xs font-bold text-accent uppercase tracking-wider">Leaderboard Status</p>
                              <div className="w-8 h-8 rounded-full bg-blue-50 text-accent flex items-center justify-center">
                                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 15l-2 5l2 2l2-2l-2-5z M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"/></svg>
                              </div>
                           </div>
                           <div className="space-y-5">
                              <div className="flex justify-between items-end">
                                 <div>
                                    <p className="text-xs text-slate-500 font-medium">Global Rank</p>
                                    <p className="text-3xl font-extrabold text-slate-900 leading-tight">#{user.leaderboard.rank || 'N/A'}</p>
                                 </div>
                                 <div className="text-right">
                                    <p className="text-xs text-slate-500 font-medium">Experience</p>
                                    <p className="text-2xl font-bold text-slate-900 leading-tight">{user.leaderboard.xp?.toLocaleString() || '0'} XP</p>
                                 </div>
                              </div>
                              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                                 <span className="text-xs text-slate-900 font-semibold">Level</span>
                                 <span className="px-3 py-1 bg-blue-50 text-accent border border-blue-200 text-xs rounded-full font-semibold">{user.leaderboard.level || 'Novice'}</span>
                              </div>
                           </div>
                        </div>
                     )}

                     {/* Account Details */}
                     <div className="bento-panel bg-white border border-slate-200/80 p-6 space-y-3 rounded-2xl shadow-sm">
                        <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">{t('accountInfo') || 'Account Info'}</p>
                        <div className="flex justify-between items-center text-xs">
                           <span className="text-slate-500 font-medium">User ID</span>
                           <span className="text-slate-900 font-bold tracking-wide">#{user?._id?.slice(-8).toUpperCase() || 'N/A'}</span>
                        </div>
                     </div>
                  </div>

                  {/* [PANEL B]: MAIN CONTENT (Col 4-9) */}
                  <div className="md:col-span-6 space-y-6">
                     <div className="bento-panel bg-white border border-slate-200/80 p-2 rounded-2xl shadow-sm relative z-10">
                        <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} compact={true} />
                     </div>

                     <div className="bento-panel bg-white border border-slate-200/80 p-6 md:p-8 relative rounded-2xl overflow-hidden shadow-sm">
                        {activeTab === 'profile' && <ProfileForm />}
                        {activeTab === 'security' && <SecuritySettings />}
                        {activeTab === 'academic' && <AcademicInfo />}
                     </div>
                  </div>

                  {/* [PANEL C]: PERSONALITY & SUMMARY (Col 10-12) */}
                  <div className="md:col-span-3 space-y-6 md:sticky md:top-24 h-fit">
                     
                     {/* Personality Section */}
                     {user?.personality && (
                        <div className="bento-panel bg-white border border-slate-200/80 p-7 relative overflow-hidden rounded-2xl shadow-sm">
                           <div className="space-y-6">
                              <div className="space-y-1.5">
                                 <p className="text-xs font-bold text-accent uppercase tracking-wider">{t('personalityArchetype') || 'Personality Archetype'}</p>
                                 <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">{arche.name}</h3>
                              </div>
                              
                              {/* Personality Description */}
                              <div className="space-y-2 pt-4 border-t border-slate-100">
                                 <p className="text-xs text-slate-500 font-semibold">{t('coreDescription') || 'Core Description'}</p>
                                 <p className="text-sm text-slate-600 leading-relaxed font-normal">
                                    {arche.desc}
                                 </p>
                              </div>
                           </div>
                        </div>
                     )}

                     {/* Bio Summary */}
                     <div className="bento-panel bg-white border border-slate-200/80 p-7 relative overflow-hidden rounded-2xl shadow-sm h-fit">
                        <div className="space-y-6">
                           <div className="space-y-2">
                              <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">{t('bioSummary') || 'Bio Summary'}</p>
                              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                                 {user?.bio || (t('noBioRecorded') || 'No bio recorded in the registry.')}
                              </p>
                           </div>
                           <div className="pt-4 space-y-2.5 border-t border-slate-100">
                              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('badgesTitle') || 'Badges'}</p>
                              <div className="flex flex-wrap gap-2">
                                 {[t('earlyAdopter') || 'Early Adopter', t('verifiedUser') || 'Verified User'].map((badge, i) => (
                                    <div key={i} className="px-3.5 py-1 bg-blue-50 border border-blue-200 text-xs font-semibold text-accent rounded-full">
                                       {badge}
                                    </div>
                                 ))}
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

                </div>
            )}
         </div>
      </main>

    </div>
  )
}

export default Profile
