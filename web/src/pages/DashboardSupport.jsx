import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import { useDispatch, useSelector } from 'react-redux';
import { createSupportTicket, fetchMyTickets, resetSupportState } from '../redux/slices/supportSlice';
import { useLanguage } from '../context/LanguageContext';

const DashboardSupport = () => {
    const dispatch = useDispatch();
    const { t } = useLanguage();
    const { tickets, loading, submitting, error, success } = useSelector((state) => state.support);
    const { user } = useSelector((state) => state.auth);

    const [activeTab, setActiveTab] = useState('raise');
    const [queryType, setQueryType] = useState('general');
    const [charCount, setCharCount] = useState(0);
    const [showEmojis, setShowEmojis] = useState(false);
    const containerRef = useRef(null);
    const fileInputRef = useRef(null);

    const quickEmojis = ['🆘', '⚠️', '🐞', '💳', '📧', '📎', '💬', '⚡'];

    // Form State
    const [formData, setFormData] = useState({
        userName: user?.name || '',
        userEmail: user?.email || '',
        userPhone: '',
        subject: '',
        description: '',
        priority: 'medium',
        attachment: null
    });

    useEffect(() => {
        if (activeTab === 'my') {
            dispatch(fetchMyTickets());
        }
    }, [dispatch, activeTab]);

    useEffect(() => {
        if (success) {
            alert('Ticket created successfully! Our team will respond shortly.');
            setFormData({
                userName: user?.name || '',
                userEmail: user?.email || '',
                userPhone: '',
                subject: '',
                description: '',
                priority: 'medium',
                attachment: null
            });
            setCharCount(0);
            dispatch(resetSupportState());
        }
    }, [success, dispatch, user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'description') setCharCount(value.length);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.size > 10 * 1024 * 1024) {
            alert('File exceeds 10MB limit.');
            return;
        }
        setFormData(prev => ({ ...prev, attachment: file }));
    };

    const addEmoji = (emoji) => {
        setFormData(prev => ({ ...prev, description: prev.description + emoji }));
        setCharCount(prev => prev + emoji.length);
        setShowEmojis(false);
    };

    const handleSubmit = () => {
        if (!formData.subject || !formData.description || !formData.userEmail) {
            alert('Subject, Description, and Email are required.');
            return;
        }

        const data = new FormData();
        data.append('subject', `${formData.subject}`);
        data.append('category', queryType);
        data.append('description', formData.description);
        data.append('priority', formData.priority);
        data.append('userName', formData.userName);
        data.append('userEmail', formData.userEmail);
        data.append('userPhone', formData.userPhone);
        if (formData.attachment) {
            data.append('attachment', formData.attachment);
        }

        dispatch(createSupportTicket(data));
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        const ctx = gsap.context(() => {
            gsap.fromTo('.support-reveal',
                { y: 20, opacity: 0 },
                { 
                    y: 0, 
                    opacity: 1, 
                    duration: 0.6, 
                    stagger: 0.08, 
                    ease: 'power2.out' 
                }
            );
        }, containerRef);
        return () => ctx.revert();
    }, [activeTab]);

    const queryTypes = [
        { id: 'general', title: 'General Inquiry', desc: 'General requests & information', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 0 1-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
        { id: 'technical', title: 'Technical Support', desc: 'Platform issues & troubleshooting', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' },
        { id: 'bug', title: 'Bug Report', desc: 'Unexpected behavior or errors', icon: 'M9.172 19.172a4 4 0 0 1 5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M9.172 19.172a4 4 0 0 1 5.656 0' },
        { id: 'billing', title: 'Billing & Payments', desc: 'Invoices, refunds & subscriptions', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3z' }
    ];

    return (
        <div ref={containerRef} className="min-h-screen bg-[#F3F6FB] text-[#344054] relative pb-16">
            <DashboardHeader />
            
            <main className="pt-24 pb-16 px-4 md:px-12">
                <div className="max-w-[1600px] mx-auto space-y-10">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between items-start gap-6 support-reveal opacity-0">
                        <div className="space-y-2">
                           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-accent text-xs font-semibold">
                              <span>Support Hub</span>
                           </div>
                           <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                               {t('supportCenter') || 'Support Center'}
                           </h1>
                        </div>
                    </div>

                    {/* Tab Switcher */}
                    <div className="flex flex-col md:flex-row justify-between items-center py-4 border-y border-slate-200 gap-4 support-reveal opacity-0">
                        <div className="flex items-center gap-2 bg-slate-100 p-1.5 border border-slate-200 rounded-2xl w-full md:w-auto">
                            <button 
                                onClick={() => setActiveTab('raise')}
                                className={`text-xs font-bold uppercase tracking-wider transition-all px-6 py-2.5 rounded-xl cursor-pointer
                                  ${activeTab === 'raise' ? 'text-white bg-accent shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
                            >
                                {t('raiseTicket') || 'Raise a Ticket'}
                            </button>
                            <button 
                                onClick={() => setActiveTab('my')}
                                className={`text-xs font-bold uppercase tracking-wider transition-all px-6 py-2.5 rounded-xl cursor-pointer
                                  ${activeTab === 'my' ? 'text-white bg-accent shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
                            >
                                {t('myTickets') || 'My Tickets'}
                            </button>
                        </div>
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'raise' ? (
                        <div className="space-y-10">
                            {/* Layout Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                {/* Contact Info */}
                                <div className="bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl shadow-sm space-y-6 support-reveal opacity-0">
                                    <div className="space-y-1 border-b border-slate-100 pb-3">
                                       <h3 className="text-xl font-bold text-slate-900">{t('contactInfo') || 'Contact Information'}</h3>
                                       <p className="text-xs text-slate-500">Provide your contact details for ticket resolution</p>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold text-slate-700">{t('fullNameLabel') || 'Full Name'} *</label>
                                                <input 
                                                    type="text" 
                                                    name="userName"
                                                    value={formData.userName}
                                                    onChange={handleInputChange}
                                                    placeholder="Your name" 
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm text-slate-900 placeholder:text-slate-400"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold text-slate-700">{t('emailAddressLabel') || 'Email Address'} *</label>
                                                <input 
                                                    type="email" 
                                                    name="userEmail"
                                                    value={formData.userEmail}
                                                    onChange={handleInputChange}
                                                    placeholder="Your email" 
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm text-slate-900 placeholder:text-slate-400"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold text-slate-700">{t('phoneNumberLabel') || 'Phone Number'}</label>
                                                <input 
                                                    type="tel" 
                                                    name="userPhone"
                                                    value={formData.userPhone}
                                                    onChange={handleInputChange}
                                                    placeholder="Phone number" 
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm text-slate-900 placeholder:text-slate-400"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-semibold text-slate-700">{t('subjectLabel') || 'Subject'} *</label>
                                                <input 
                                                    type="text" 
                                                    name="subject"
                                                    value={formData.subject}
                                                    onChange={handleInputChange}
                                                    placeholder="Brief description of the issue" 
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm text-slate-900 placeholder:text-slate-400"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Select Query */}
                                <div className="bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl shadow-sm space-y-6 support-reveal opacity-0">
                                    <div className="space-y-1 border-b border-slate-100 pb-3">
                                       <h3 className="text-xl font-bold text-slate-900">{t('supportCategory') || 'Category'}</h3>
                                       <p className="text-xs text-slate-500">Select the topic that best matches your inquiry</p>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {queryTypes.map((type) => (
                                            <div 
                                                key={type.id}
                                                onClick={() => setQueryType(type.id)}
                                                className={`p-4 border rounded-xl transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[110px]
                                                  ${queryType === type.id ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-100' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}
                                            >
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                                                  ${queryType === type.id ? 'bg-accent text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={type.icon}/></svg>
                                                </div>
                                                <div className="space-y-0.5 mt-2">
                                                    <h4 className={`text-xs font-bold ${queryType === type.id ? 'text-accent' : 'text-slate-900'}`}>{type.title}</h4>
                                                    <p className="text-[11px] text-slate-500">{type.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Description & Attachments */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 support-reveal opacity-0">
                                <div className="lg:col-span-8 bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl shadow-sm space-y-4">
                                    <div className="space-y-1 border-b border-slate-100 pb-3">
                                       <h3 className="text-xl font-bold text-slate-900">{t('intelligenceBriefingTitle') || 'Issue Details'}</h3>
                                       <p className="text-xs text-slate-500">Please describe your question or issue in detail</p>
                                    </div>
                                    <div className="relative">
                                        <textarea 
                                            name="description"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            placeholder={t('describeSituationPlaceholder') || 'Describe your issue here...'}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 h-48 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all text-sm text-slate-900 resize-none placeholder:text-slate-400"
                                        />
                                        
                                        {/* Emoji Trigger */}
                                        <div className="absolute top-3 right-3 flex items-center gap-2">
                                            <button 
                                                onClick={() => setShowEmojis(!showEmojis)}
                                                className={`p-1.5 transition-colors cursor-pointer ${showEmojis ? 'text-accent' : 'text-slate-400 hover:text-slate-700'}`}
                                                title="Symbols"
                                            >
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
                                            </button>
                                            
                                            {showEmojis && (
                                                <div className="absolute top-10 right-0 bg-white border border-slate-200 rounded-xl p-2 flex gap-1.5 z-50 shadow-lg">
                                                    {quickEmojis.map(emoji => (
                                                        <button 
                                                            key={emoji}
                                                            onClick={() => addEmoji(emoji)}
                                                            className="hover:scale-125 transition-transform p-1 cursor-pointer"
                                                        >
                                                            {emoji}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="absolute bottom-3 right-4 text-xs text-slate-400 font-medium">
                                            {charCount} / 1000
                                        </div>
                                    </div>
                                </div>

                                <div className="lg:col-span-4 bg-white border border-slate-200/80 p-6 md:p-8 rounded-2xl shadow-sm space-y-4">
                                    <div className="space-y-1 border-b border-slate-100 pb-3">
                                       <h3 className="text-xl font-bold text-slate-900">{t('attachmentsTitle') || 'Attachment'}</h3>
                                       <p className="text-xs text-slate-500">Optional screenshot or doc (max 10MB)</p>
                                    </div>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        className="hidden" 
                                        accept="image/*,.pdf"
                                    />
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className={`border-2 border-dashed rounded-xl p-6 h-48 flex flex-col items-center justify-center gap-3 hover:border-blue-300 transition-all cursor-pointer group bg-slate-50
                                          ${formData.attachment ? 'border-accent bg-blue-50/50' : 'border-slate-200'}`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all
                                          ${formData.attachment ? 'bg-accent text-white font-bold' : 'bg-white text-slate-500 border border-slate-200'}`}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                {formData.attachment ? <path d="M20 6L9 17l-5-5"/> : <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5-5 5 5m-5-5v12"/>}
                                            </svg>
                                        </div>
                                        <div className="text-center space-y-0.5">
                                            <p className="text-xs font-bold text-slate-800">
                                                {formData.attachment ? formData.attachment.name : (t('submitAssetsLabel') || 'Upload File')}
                                            </p>
                                            <p className="text-[11px] text-slate-400">PDF, PNG, JPG up to 10MB</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end pt-4">
                                <button 
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="bg-accent hover:bg-blue-800 text-white px-8 py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                                >
                                    {submitting ? 'Submitting...' : (t('submitDispatch') || 'Submit Ticket')}
                                </button>
                                {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
                            </div>
                        </div>
                    ) : (
                        <div className="support-reveal opacity-0 space-y-6">
                            <div className="space-y-1">
                                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{t('raisedTickets') || 'Your Tickets'}</h3>
                                <p className="text-xs text-slate-500">History of all support requests and inquiries</p>
                            </div>
                            
                            <div className="overflow-hidden border border-slate-200 bg-white rounded-2xl shadow-sm">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-700 uppercase tracking-wider font-bold">
                                            <th className="p-4 pl-6 border-r border-slate-200">Ticket ID</th>
                                            <th className="p-4 border-r border-slate-200">Subject</th>
                                            <th className="p-4 border-r border-slate-200">Category</th>
                                            <th className="p-4 border-r border-slate-200">Status</th>
                                            <th className="p-4 pr-6 text-right">Created</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                        {loading ? (
                                            <tr>
                                                <td colSpan="5" className="p-12 text-center text-slate-500 animate-pulse font-medium">{t('retrievingDispatches') || 'Loading tickets...'}</td>
                                            </tr>
                                        ) : tickets.length > 0 ? (
                                            tickets.map((ticket) => (
                                                <tr key={ticket._id} className="hover:bg-blue-50/20 transition-all cursor-pointer group">
                                                    <td className="p-4 pl-6 font-semibold text-slate-500">#{ticket._id?.slice(-6).toUpperCase()}</td>
                                                    <td className="p-4 font-bold text-slate-900 group-hover:text-accent transition-colors">{ticket.subject}</td>
                                                    <td className="p-4">
                                                        <span className="border border-slate-200 bg-slate-50 px-2.5 py-0.5 rounded-full text-slate-700 font-semibold capitalize">{ticket.category}</span>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-2 h-2 rounded-full ${ticket.status === 'resolved' ? 'bg-green-500' : ticket.status === 'open' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                                                            <span className="font-semibold text-slate-800 capitalize">{ticket.status}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-4 pr-6 text-right text-slate-500 font-medium">
                                                        {new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="p-12 text-center text-slate-400 font-medium">{t('noDispatchesFound') || 'No tickets found'}</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default DashboardSupport;
