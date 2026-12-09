import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCourseDetail } from '../redux/slices/courseSlice';
import sanitizeDisplay from '../utils/textSanitize';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import authorizedFetch from '../utils/apiClient';

const DashboardAssignment = () => {
    const { courseId, id } = useParams();
    const dispatch = useDispatch();
    const { currentCourse, detailLoading } = useSelector((state) => state.courses);

    const [activeTab, setActiveTab] = useState('instructions'); // 'instructions', 'submission', 'my_submissions'
    const [writtenResponse, setWrittenResponse] = useState('');
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submissions, setSubmissions] = useState([]);
    const [submissionsLoading, setSubmissionsLoading] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (!currentCourse || String(currentCourse._id) !== String(courseId)) {
            dispatch(fetchCourseDetail(courseId));
        }
    }, [courseId, dispatch, currentCourse]);

    useEffect(() => {
        if (activeTab === 'my_submissions' && id) {
            fetchUserSubmissions();
        }
    }, [activeTab, id]);

    // Find the lesson/assignment in the loaded course
    let assignment = null;
    let lessonTitle = '';
    if (currentCourse) {
        for (const m of currentCourse.modules || []) {
            for (const l of m.lessons || []) {
                const lid = l._id || l.id;
                if (String(lid) === String(id) && l.assignment) {
                    assignment = l.assignment;
                    lessonTitle = l.title;
                    break;
                }
            }
            if (assignment) break;
        }
    }

    const fetchUserSubmissions = async () => {
        if (!assignment?._id) return;
        setSubmissionsLoading(true);
        try {
            const response = await authorizedFetch(`/assignment-submissions/my`);
            if (response.ok) {
                const data = await response.json();
                const filtered = (data.data || []).filter(sub => {
                    const subAssignmentId = typeof sub.assignmentId === 'object' ? sub.assignmentId?._id : sub.assignmentId;
                    return String(subAssignmentId) === String(assignment._id);
                });
                setSubmissions(filtered);
            }
        } catch (error) {
            console.error('Failed to fetch submissions:', error);
        } finally {
            setSubmissionsLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setSelectedFiles(prev => [...prev, ...files]);
    };

    const removeFile = (index) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        if (!writtenResponse && selectedFiles.length === 0) {
            alert('Please provide a written response or attach a file.');
            return;
        }

        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('submissionText', writtenResponse);
            selectedFiles.forEach((file) => {
                formData.append('attachments', file);
            });
            formData.append('courseId', courseId);
            formData.append('lessonId', id);
            formData.append('assignmentId', assignment._id);

            const response = await authorizedFetch(`/assignment-submissions/`, {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                setWrittenResponse('');
                setSelectedFiles([]);
                setShowSuccessModal(true);
                fetchUserSubmissions();
            } else {
                const err = await response.json();
                alert(err.message || 'Submission failed. Please try again.');
            }
        } catch (error) {
            console.error('Submission error:', error);
            alert('An error occurred during submission.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (detailLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
            </div>
        );
    }

    if (!assignment) {
        return (
            <div className="min-h-screen bg-[#F3F6FB] text-[#344054] flex items-center justify-center p-8">
                <div className="max-w-md text-center space-y-4 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="w-14 h-14 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto text-red-500">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">Assignment Not Found</h2>
                    <p className="text-sm text-slate-500">The requested assignment could not be loaded or is not available.</p>
                    <Link to="/dashboard/my-courses" className="inline-block px-6 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-xl transition-all">
                        Back to Courses
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F3F6FB] text-[#344054] selection:bg-accent/40 relative pb-20">
            <DashboardHeader />
            
            <main className="pt-28 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
                <div className="space-y-8">
                    {/* Header */}
                    <div className="space-y-3">
                        <Link to={`/dashboard/course/${courseId}`} className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-accent transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6"/></svg>
                            Back to Course
                        </Link>
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold">
                                <span>Assignment Practical Assessment</span>
                            </div>
                            <h1 className="text-2xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
                                {sanitizeDisplay(assignment.title || lessonTitle)}
                            </h1>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex border-b border-slate-200 gap-2">
                        {[
                            { id: 'instructions', label: 'Instructions' },
                            { id: 'submission', label: 'Submit Work' },
                            { id: 'my_submissions', label: 'My Submissions' }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-6 py-3 text-xs font-bold rounded-t-xl transition-all border-b-2
                                    ${activeTab === tab.id 
                                        ? 'text-accent border-accent bg-blue-50/40' 
                                        : 'text-slate-500 hover:text-slate-900 border-transparent hover:bg-slate-100/50'}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column */}
                        <div className="lg:col-span-8 space-y-6">
                            {activeTab === 'instructions' && (
                                <div className="space-y-6">
                                    <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
                                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                                <polyline points="14 2 14 8 20 8"/>
                                            </svg>
                                            Assignment Overview & Instructions
                                        </h3>
                                        <div className="text-sm md:text-base text-slate-700 leading-relaxed space-y-4 border-t border-slate-100 pt-4">
                                            {assignment.description?.split('\n').map((para, i) => (
                                                <p key={i}>{para}</p>
                                            )) || <p>No instructions provided.</p>}
                                        </div>
                                    </div>

                                    {/* Resources */}
                                    {(assignment.documentFile || assignment.attachmentFile) && (
                                        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
                                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent">
                                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                                    <polyline points="7 10 12 15 17 10"/>
                                                    <line x1="12" y1="15" x2="12" y2="3"/>
                                                </svg>
                                                Resources & Reference Documents
                                            </h3>
                                            <div className="space-y-3 border-t border-slate-100 pt-4">
                                                {assignment.documentFile && (
                                                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-blue-50/30 transition-all">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-lg bg-blue-100/60 text-accent flex items-center justify-center shrink-0">
                                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-bold text-slate-900">Assignment Document</p>
                                                                <p className="text-xs text-slate-500">PDF Attachment</p>
                                                            </div>
                                                        </div>
                                                        <a 
                                                            href={(() => {
                                                                const file = assignment.documentFile;
                                                                if (!file) return '#';
                                                                if (file.startsWith('http')) return file;
                                                                const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
                                                                const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                                                                return `${baseUrl}${file.startsWith('/') ? '' : '/'}${file}`;
                                                            })()} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="px-4 py-2 bg-accent hover:bg-accent/90 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                                                        >
                                                            View PDF
                                                        </a>
                                                    </div>
                                                )}
                                                {assignment.attachmentFile && (
                                                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-blue-50/30 transition-all">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-lg bg-emerald-100/60 text-emerald-700 flex items-center justify-center shrink-0">
                                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-bold text-slate-900">Reference Document</p>
                                                                <p className="text-xs text-slate-500">Additional Material</p>
                                                            </div>
                                                        </div>
                                                        <a 
                                                            href={(() => {
                                                                const file = assignment.attachmentFile;
                                                                if (!file) return '#';
                                                                if (file.startsWith('http')) return file;
                                                                const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.divyamfin.com';
                                                                const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                                                                return `${baseUrl}${file.startsWith('/') ? '' : '/'}${file}`;
                                                            })()} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-all"
                                                        >
                                                            Download
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'submission' && (
                                <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
                                    <h3 className="text-lg font-bold text-slate-900">Submit Your Assessment</h3>

                                    <div className="space-y-5">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                                                Written Response
                                            </label>
                                            <textarea 
                                                value={writtenResponse}
                                                onChange={(e) => setWrittenResponse(e.target.value)}
                                                placeholder="Write your findings, calculation steps, or explanation here..."
                                                className="w-full h-48 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-800 focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all outline-none resize-y"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                                                File Attachments (Optional)
                                            </label>
                                            <div 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-full py-12 border-2 border-dashed border-slate-200 bg-slate-50 hover:bg-blue-50/20 hover:border-accent/40 transition-all cursor-pointer text-center rounded-2xl p-6"
                                            >
                                                <input 
                                                    type="file" 
                                                    multiple 
                                                    ref={fileInputRef} 
                                                    onChange={handleFileChange}
                                                    className="hidden" 
                                                />
                                                <div className="space-y-3">
                                                    <div className="w-12 h-12 rounded-full bg-blue-100/60 text-accent flex items-center justify-center mx-auto">
                                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                                                    </div>
                                                    <p className="text-sm font-semibold text-slate-800">Drag and drop files here, or <span className="text-accent underline">browse</span></p>
                                                    <p className="text-xs text-slate-400">PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (Max 10MB each)</p>
                                                </div>
                                            </div>

                                            {selectedFiles.length > 0 && (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                                                    {selectedFiles.map((file, i) => (
                                                        <div key={i} className="flex items-center justify-between p-3 bg-slate-100 rounded-xl border border-slate-200">
                                                            <span className="text-xs font-medium text-slate-800 truncate pr-2">{file.name}</span>
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); removeFile(i); }} 
                                                                className="text-red-400 hover:text-red-600 p-1 shrink-0"
                                                            >
                                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-4">
                                            <button 
                                                onClick={handleSubmit}
                                                disabled={isSubmitting}
                                                className="px-8 py-3.5 bg-accent hover:bg-accent/90 text-white font-bold text-sm rounded-xl shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                                                        </svg>
                                                        Submitting...
                                                    </>
                                                ) : (
                                                    <>
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polyline points="22 2 15 22 11 13 2 9 22 2"/></svg>
                                                        Submit Assignment
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'my_submissions' && (
                                <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
                                    <h3 className="text-lg font-bold text-slate-900">My Submissions for This Assignment</h3>

                                    {submissionsLoading ? (
                                        <div className="py-12 text-center text-slate-400 text-sm">
                                            Loading submissions...
                                        </div>
                                    ) : submissions.length === 0 ? (
                                        <div className="py-12 text-center text-slate-400 text-sm">
                                            No submissions yet. Submit your assignment using the "Submit Work" tab.
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {submissions.map((sub, i) => (
                                                <div key={i} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                                                    <div className="flex justify-between items-start gap-4">
                                                        <div>
                                                            <p className="text-xs text-slate-500">Submitted On</p>
                                                            <p className="text-sm font-bold text-slate-900">
                                                                {new Date(sub.createdAt).toLocaleDateString()} at {new Date(sub.createdAt).toLocaleTimeString()}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5
                                                                ${sub.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                                                  sub.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
                                                                  'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                                                                {sub.status || 'Pending Review'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {sub.feedback && (
                                                        <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                                                            <p className="text-xs font-bold text-accent uppercase tracking-wider">Instructor Feedback</p>
                                                            <p className="text-sm text-slate-700">{sub.feedback}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Right Column: Parameters Card */}
                        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                                <h3 className="text-base font-bold text-slate-900">Assignment Parameters</h3>
                                
                                <div className="space-y-4 divide-y divide-slate-100">
                                    <div className="flex justify-between items-center pt-2">
                                        <span className="text-xs text-slate-500 font-medium">Time Limit</span>
                                        <span className="text-sm font-bold text-slate-900">{assignment.duration || 60} Minutes</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-4">
                                        <span className="text-xs text-slate-500 font-medium">Max Score</span>
                                        <span className="text-sm font-bold text-slate-900">{assignment.score || 0} / {assignment.maxScore || 100} PTS</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-4">
                                        <span className="text-xs text-slate-500 font-medium">Language</span>
                                        <span className="text-sm font-bold text-slate-900">{assignment.language || 'English'}</span>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => setActiveTab('submission')}
                                    className="w-full py-3.5 bg-accent hover:bg-accent/90 text-white font-bold text-sm rounded-xl shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    Go to Submission
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                    <div className="max-w-md w-full bg-white rounded-2xl p-8 shadow-2xl space-y-6 text-center border border-slate-200">
                        <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                        
                        <div className="space-y-2">
                            <h2 className="text-2xl font-extrabold text-slate-900">Assignment Submitted!</h2>
                            <p className="text-sm text-slate-600">
                                Your submission has been received successfully. You will receive review feedback soon.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 pt-2">
                            <button 
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    setActiveTab('my_submissions');
                                }}
                                className="w-full py-3 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                            >
                                View My Submissions
                            </button>
                            <button 
                                onClick={() => setShowSuccessModal(false)}
                                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardAssignment;
