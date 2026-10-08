import React, { useEffect, useRef, useState } from 'react'
import EmojiPicker from 'emoji-picker-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useDispatch, useSelector } from 'react-redux'
import { fetchThreads, fetchForumStats, likeThread, postReply, createThread } from '../redux/slices/forumSlice'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import CreateTopicModal from '../components/dashboard/CreateTopicModal'
import ForumFilterModal from '../components/dashboard/ForumFilterModal'
import DashboardLoading from '../components/dashboard/DashboardLoading'
import { useLanguage } from '../context/LanguageContext'
import { API_BASE } from '../utils/apiBase'

gsap.registerPlugin(ScrollTrigger)

const DashboardForum = () => {
  const containerRef = useRef(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [fullImageUrl, setFullImageUrl] = useState(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const dispatch = useDispatch()
  const { t } = useLanguage()
  const { threads, loading, total, stats: forumStats, currentPage, totalPages } = useSelector((state) => state.forum)
  const user = useSelector((state) => state.auth.user)
  const loaderRef = useRef(null)

  useEffect(() => {
    dispatch(fetchThreads({ page: 1, limit: 10 }))
    dispatch(fetchForumStats())
  }, [dispatch])

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loading && currentPage < totalPages) {
        dispatch(fetchThreads({ page: currentPage + 1, limit: 10 }))
      }
    }, { threshold: 0.1 })

    if (loaderRef.current) {
      observer.observe(loaderRef.current)
    }

    return () => {
      if (loaderRef.current) {
        observer.unobserve(loaderRef.current)
      }
    }
  }, [dispatch, loading, currentPage, totalPages])

  const timeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.round((now - date) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const mapReplies = (replies) => {
    if (!replies) return [];
    return replies.map(r => ({
      id: r._id || Math.random().toString(),
      author: r.repliedBy?.fullName || 'Anonymous',
      role: r.repliedBy?.role?.substring(0, 2)?.toUpperCase() || 'US',
      profilePicture: r.repliedBy?.profilePicture,
      time: timeAgo(r.createdAt),
      content: r.content || '',
      replies: mapReplies(r.nestedReplies || [])
    }))
  }

  const questions = threads.map((thread) => ({
    id: thread._id,
    author: thread.createdBy?.fullName || 'Anonymous',
    authorRole: thread.createdBy?.role === 'admin' ? 'ADMIN' : 'MEMBER',
    profilePicture: thread.createdBy?.profilePicture,
    time: timeAgo(thread.createdAt),
    category: thread.tags?.[0] || 'GENERAL',
    allTags: thread.tags || [],
    title: thread.title,
    content: thread.content,
    attachments: thread.attachments || [],
    likes: thread.likeCount || 0,
    likesArray: thread.likes || [],
    repliesCount: thread.replies?.length || 0,
    replies: mapReplies(thread.replies)
  }))

  const tags = ['#Mindset', '#Feedback', '#Paid Ads', '#SEO', '#Client Acquisition', '#Operations']
  
  const totalTopicsCount = forumStats?.totalTopics !== undefined ? forumStats.totalTopics : (total || threads.length);
  const communityMembersCount = forumStats?.communityMembers !== undefined ? `${Number(forumStats.communityMembers).toLocaleString()}+` : '1,250+';
  const newThisWeekCount = forumStats?.newThisWeek !== undefined ? forumStats.newThisWeek : 0;

  const stats = [
    { label: 'TOTAL TOPICS', value: totalTopicsCount },
    { label: 'COMMUNITY MEMBERS', value: communityMembersCount },
    { label: 'NEW THIS WEEK', value: newThisWeekCount }
  ]
  const discourseTags = ['#TYPOGRAPHY', '#EDITORIAL', '#GRIDSYSTEMS', '#UXDESIGN', '#ASYMMETRY']

  useEffect(() => {
    window.scrollTo(0, 0)
    if (!loading && threads.length > 0) {
      const ctx = gsap.context(() => {
        gsap.fromTo('.forum-dash-reveal',
          { y: 20, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.5,
            ease: 'power2.out',
            stagger: 0.05
          }
        )
      }, containerRef)

      return () => ctx.revert()
    }
  }, [loading, threads])

  const QuestionCard = ({ question }) => {
    const [isOpen, setIsOpen] = useState(false)
    const [likesCount, setLikesCount] = useState(typeof question.likes === 'string' ? parseInt(question.likes.replace('K', '')) * 1000 : (question.likes || 0))
    const [sentiment, setSentiment] = useState(question.likesArray?.includes(user?._id) ? 'like' : null)
    const [repliesList, setRepliesList] = useState(question.replies)
    const [replyText, setReplyText] = useState('')
    const [showEmoji, setShowEmoji] = useState(false)
    const [attachment, setAttachment] = useState(null)
    const [repliesCount, setRepliesCount] = useState(parseInt(question.repliesCount) || 0)

    const fileInputRef = useRef(null)
    const contentRef = useRef(null)

    useEffect(() => {
      if (isOpen) {
        gsap.to(contentRef.current, { height: 'auto', opacity: 1, duration: 0.4, ease: 'power2.out' })
      } else {
        gsap.to(contentRef.current, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.in' })
      }
    }, [isOpen])

    const handlePostReply = () => {
      if (!replyText.trim()) return;
      dispatch(postReply({
        threadId: question.id,
        content: replyText,
        attachment: attachment
      }))
        .then((res) => {
          if (res.meta.requestStatus === 'fulfilled') {
            setReplyText('')
            setAttachment(null)
            setShowEmoji(false)
            if (res.payload.data) {
              const newReply = {
                id: res.payload.data._id,
                author: user?.fullName || 'Me',
                role: user?.role?.substring(0, 2)?.toUpperCase() || 'ME',
                profilePicture: user?.profilePicture,
                time: 'Just now',
                content: replyText,
                replies: []
              }
              setRepliesList(prev => [...prev, newReply])
              setRepliesCount(prev => prev + 1)
            }
          }
        })
    }

    const formatCount = (count) => {
      if (count >= 1000) return (count / 1000).toFixed(1) + 'K'
      return count
    }

    return (
      <div className="forum-dash-reveal bg-white border border-slate-200/80 hover:border-accent/40 p-6 md:p-8 mb-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative group">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3.5">
            {question.profilePicture && question.profilePicture !== 'default-profile.png' ? (
              <img
                src={(() => {
                  const pic = question.profilePicture;
                  if (!pic) return '/news_placeholder.png';
                  if (pic.startsWith('http')) return pic;
                  const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
                  const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                  return `${baseUrl}/uploads/profiles/${pic}`;
                })()}
                alt={question.author}
                className="w-10 h-10 rounded-full object-cover border border-slate-200"
                onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
              />
            ) : null}
            {(!question.profilePicture || question.profilePicture === 'default-profile.png') && (
              <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200/80 flex items-center justify-center text-accent font-bold text-sm">
                {question.author?.charAt(0)?.toUpperCase()}
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-900">{question.author}</span>
              <span className="text-xs text-slate-500">{question.time} • <span className="font-semibold text-accent">{question.authorRole}</span></span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-lg md:text-xl font-bold text-slate-900 group-hover:text-accent transition-colors leading-snug">
              {question.title}
            </h2>

            {/* Tags */}
            {question.allTags && question.allTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {question.allTags.map((tag, idx) => (
                  <span key={idx} className="px-2.5 py-0.5 bg-blue-50 border border-blue-200/60 text-accent text-xs font-semibold rounded-lg">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {question.content && (
              <p className="text-xs md:text-sm leading-relaxed text-slate-600 font-normal">
                {question.content}
              </p>
            )}

            {/* Image Attachments */}
            {question.attachments && question.attachments.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                {question.attachments.filter(att => {
                  const path = typeof att === 'string' ? att : (att.type || '');
                  return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(path);
                }).map((att, idx) => {
                  const path = typeof att === 'string' ? att : (att.type || '');
                  const fullUrl = path.startsWith('http') ? path : `${API_BASE}/${path.startsWith('uploads/') ? path : `uploads/forum/${path}`}`;

                  return (
                    <div key={idx} className="attachment-item relative aspect-video bg-slate-100 border border-slate-200 rounded-xl overflow-hidden group/img shadow-sm">
                      <img
                        src={fullUrl}
                        alt={`Attachment ${idx}`}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-105"
                        onError={(e) => {
                          e.target.closest('.attachment-item').style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                        <button
                          onClick={() => setFullImageUrl(fullUrl)}
                          className="p-3 bg-accent text-white rounded-full shadow-md"
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-slate-700">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (sentiment === 'like') return;
                  setSentiment('like');
                  setLikesCount(prev => prev + 1);
                  dispatch(likeThread(question.id));
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                  sentiment === 'like' 
                  ? 'bg-accent border-accent text-white' 
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-accent hover:text-accent'
                }`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill={sentiment === 'like' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></svg>
                <span>{formatCount(likesCount)}</span>
              </button>

              <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:border-accent hover:text-accent transition-all text-xs font-bold"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                <span>{repliesCount} {repliesCount === 1 ? 'Reply' : 'Replies'}</span>
              </button>
            </div>

            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className={`w-8 h-8 flex items-center justify-center border border-slate-200 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-700 transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 14l-7 7-7-7" /></svg>
            </button>
          </div>
        </div>

        <div ref={contentRef} className="overflow-hidden" style={{ height: 0, opacity: 0 }}>
          <div className="mt-6 pt-6 border-t border-slate-100 space-y-6">
            {repliesList.map((reply) => (
              <div key={reply.id} className="flex gap-3.5">
                {reply.profilePicture && reply.profilePicture !== 'default-profile.png' ? (
                  <img
                    src={(() => {
                      const pic = reply.profilePicture;
                      if (!pic) return '/news_placeholder.png';
                      if (pic.startsWith('http')) return pic;
                      const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
                      const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                      return `${baseUrl}/uploads/profiles/${pic}`;
                    })()}
                    alt={reply.author}
                    className="flex-shrink-0 w-8 h-8 rounded-full object-cover border border-slate-200"
                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                  />
                ) : null}
                {(!reply.profilePicture || reply.profilePicture === 'default-profile.png') && (
                  <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-accent font-bold text-xs shrink-0">
                    {reply.author.substring(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col gap-1 flex-1 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{reply.author}</span>
                    <span className="text-[11px] text-slate-400">{reply.time}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{reply.content}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Post Reply Form */}
          <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
            <div className="relative">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a helpful response..."
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs md:text-sm text-slate-900 placeholder:text-slate-400 min-h-[100px] focus:border-accent outline-none transition-all resize-none"
              />

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  {attachment && (
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-200 rounded-lg text-xs text-accent">
                      <span className="truncate max-w-[120px] font-medium">{attachment.name}</span>
                      <button onClick={() => setAttachment(null)} className="text-slate-400 hover:text-red-600">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12" /></svg>
                      </button>
                    </div>
                  )}

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => setAttachment(e.target.files[0])}
                    className="hidden"
                  />

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-accent hover:border-accent transition-colors ${attachment ? 'text-accent border-accent' : ''}`}
                    title="Add attachment"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" /></svg>
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setShowEmoji(!showEmoji)}
                      className={`p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-accent hover:border-accent transition-colors ${showEmoji ? 'text-accent border-accent' : ''}`}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></svg>
                    </button>

                    {showEmoji && (
                      <div className="absolute bottom-full left-0 mb-2 z-50 shadow-2xl">
                        <EmojiPicker
                          theme="light"
                          onEmojiClick={(emojiData) => {
                            setReplyText(prev => prev + emojiData.emoji)
                            setShowEmoji(false)
                          }}
                          lazyLoadEmojis={true}
                          searchDisabled={true}
                          skinTonesDisabled={true}
                          previewConfig={{ showPreview: false }}
                          height={350}
                          width={280}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={handlePostReply}
                  disabled={!replyText.trim()}
                  className="bg-accent hover:bg-accent/90 text-white font-bold px-5 py-2 text-xs uppercase tracking-wider rounded-xl disabled:opacity-50 transition-all shadow-sm"
                >
                  {t('publishButton') || 'Post Reply'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 pb-20">
      <DashboardHeader />

      <main className="pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto space-y-10">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 forum-dash-reveal">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white border border-slate-200/80 p-6 rounded-2xl flex flex-col gap-1 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</span>
              <span className="text-3xl font-extrabold text-slate-900">{stat.value}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Discussion List Area */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex items-center justify-between mb-4 forum-dash-reveal">
              <div className="space-y-1">
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">{t('recentDiscourse') || 'Community Discussions'}</h1>
                <p className="text-xs text-slate-500">Ask questions, share updates, and collaborate with peers.</p>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="lg:hidden bg-accent text-white px-4 py-2 rounded-xl text-xs font-bold"
              >
                + New Topic
              </button>
            </div>
            
            {questions.map((q) => <QuestionCard key={q.id} question={q} />)}

            {/* Scroll Sentinel */}
            <div ref={loaderRef} className="py-8 flex justify-center w-full">
              {loading && <DashboardLoading />}
            </div>
          </div>

          {/* Action Sidebar - Desktop Only */}
          <div className="hidden lg:block lg:col-span-4 space-y-6 h-fit sticky top-28">
            {/* Create Topic CTA */}
            <div className="forum-dash-reveal">
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full bg-accent hover:bg-accent/90 text-white p-6 font-bold text-xs uppercase tracking-wider transition-all shadow-sm flex flex-col items-center gap-3 rounded-2xl"
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 5v14M5 12h14" /></svg>
                </div>
                <span>{t('startNewTopic') || 'Start a New Discussion'}</span>
                <span className="text-[11px] font-normal opacity-80 normal-case">{t('contributeCollective') || 'Share knowledge and ask questions to the community'}</span>
              </button>
            </div>

            {/* Tags */}
            <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm space-y-4 forum-dash-reveal">
              <h4 className="text-xs font-bold text-slate-900 tracking-wider uppercase">{t('popularTags') || 'Trending Topics'}</h4>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <button key={tag} className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-600 hover:text-accent hover:border-accent text-xs font-semibold rounded-xl transition-all">
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Community Info */}
            <div className="bg-blue-50/70 border border-blue-200/80 p-6 rounded-2xl space-y-2 forum-dash-reveal">
              <h4 className="text-xs font-bold text-accent uppercase tracking-wider">{t('intelligenceNetwork') || 'Community Guidelines'}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Be respectful and constructive. Share actionable financial strategies, code snippets, and career questions.
              </p>
            </div>
          </div>
        </div>
      </main>

      <CreateTopicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={async (data) => {
          const result = await dispatch(createThread(data))
          if (createThread.fulfilled.match(result)) {
            setShowSuccessMessage(true)
            dispatch(fetchThreads({ page: 1, limit: 10 }))
            dispatch(fetchForumStats())
            setTimeout(() => setShowSuccessMessage(false), 3000)
            return true
          }
          return false
        }}
      />

      <ForumFilterModal
        stats={stats}
        tags={tags}
        discourseTags={discourseTags}
        onStartTopic={() => setIsModalOpen(true)}
      />

      {/* Lightbox Modal */}
      {fullImageUrl && (
        <div className="fixed inset-0 z-[20000] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 md:p-12">
          <button
            onClick={() => setFullImageUrl(null)}
            className="absolute top-6 left-6 flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl transition-all"
          >
            ← Close Preview
          </button>

          <div className="relative max-w-5xl max-h-[85vh] flex items-center justify-center">
            <img
              src={fullImageUrl}
              alt="Full Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* Success Notification */}
      {showSuccessMessage && (
        <div className="fixed bottom-8 right-8 z-[30000]">
          <div className="bg-emerald-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>
            <div className="text-xs font-bold">
              Topic Published Successfully!
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardForum
