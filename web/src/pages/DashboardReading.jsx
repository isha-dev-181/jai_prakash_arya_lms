import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCourseDetail } from '../redux/slices/courseSlice';
import sanitizeDisplay from '../utils/textSanitize';
import DashboardHeader from '../components/dashboard/DashboardHeader';

const DashboardReading = () => {
    const { courseId, id } = useParams();
    const dispatch = useDispatch();
    const { currentCourse, detailLoading } = useSelector((state) => state.courses);

    useEffect(() => {
        if (!currentCourse || String(currentCourse._id) !== String(courseId)) {
            dispatch(fetchCourseDetail(courseId));
        }
    }, [courseId, dispatch, currentCourse]);

    // Find the lesson/text content in the loaded course
    let reading = null;
    let lessonData = null;
    if (currentCourse) {
        for (const m of currentCourse.modules || []) {
            for (const l of m.lessons || []) {
                const lid = l._id || l.id;
                if (String(lid) === String(id) && l.type === 'text') {
                    reading = l.textLessons?.[0];
                    lessonData = l;
                    break;
                }
            }
            if (reading) break;
        }
    }

    if (detailLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-blue-100 border-t-accent rounded-full animate-spin" />
            </div>
        );
    }

    if (!reading) {
        return (
            <div className="min-h-screen bg-[#F3F6FB] text-[#344054] flex items-center justify-center p-8">
                <div className="max-w-md text-center space-y-4 bg-white border border-slate-200 p-8 rounded-2xl shadow-sm">
                    <div className="w-16 h-16 bg-blue-50 border border-blue-200 rounded-full flex items-center justify-center mx-auto text-accent">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Reading Material Not Found</h2>
                    <p className="text-xs text-slate-500">The requested reading session could not be loaded.</p>
                    <Link to="/dashboard/my-courses" className="inline-block px-6 py-2.5 bg-accent hover:bg-blue-800 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-all">Back to Courses</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F3F6FB] text-[#344054] relative pb-16">
            <DashboardHeader />
            
            <main className="pt-24 pb-12 px-6 md:px-12">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Header Section */}
                    <div className="space-y-4">
                        <Link to={`/dashboard/course/${courseId}`} className="inline-flex items-center gap-2 text-xs font-semibold text-accent hover:text-blue-800 transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6"/></svg>
                            Back to Course
                        </Link>
                        
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-accent text-xs font-semibold">
                                <span>Reading Session</span>
                            </div>
                            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                                {sanitizeDisplay(reading.title || lessonData.title)}
                            </h1>
                            {reading.subTitle && (
                                <p className="text-base md:text-lg text-slate-600 font-medium">
                                    {sanitizeDisplay(reading.subTitle)}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Content Section */}
                    <article className="space-y-8">
                        {reading.summary && (
                            <div className="p-6 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-2">
                                <h3 className="text-xs font-bold text-accent uppercase tracking-wider">Summary</h3>
                                <div className="text-sm text-slate-700 leading-relaxed font-normal">
                                    {reading.summary}
                                </div>
                            </div>
                        )}
                        
                        <div className="bg-white border border-slate-200/80 p-6 md:p-10 rounded-2xl shadow-sm">
                            <div 
                                className="text-sm md:text-base text-slate-700 leading-relaxed space-y-6 dashboard-reading-content"
                                dangerouslySetInnerHTML={{ __html: reading.content || 'No text content available for this lesson.' }}
                            />
                        </div>
                    </article>

                    {/* Resources & Attachments */}
                    {reading.attachments && reading.attachments.length > 0 && (
                        <div className="pt-8 space-y-4 border-t border-slate-200/80">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resource Attachments</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {reading.attachments.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-300 transition-all shadow-sm">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-center text-accent">
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-900 truncate max-w-[180px]">{file.fileName || 'Resource Document'}</p>
                                                <p className="text-[10px] text-slate-400">
                                                    {new Date(file.uploadedAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <a 
                                            href={`https://api.divyamfin.com/${file.file}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="px-3 py-1.5 bg-accent hover:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-all"
                                        >
                                            Download
                                        </a>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <style>{`
                .dashboard-reading-content a { color: #0B315B; text-decoration: underline; text-underline-offset: 4px; }
                .dashboard-reading-content strong { color: #0f172a; font-weight: 700; }
                .dashboard-reading-content ul { list-style: disc; padding-left: 1.5rem; margin-top: 0.75rem; margin-bottom: 0.75rem; }
                .dashboard-reading-content ol { list-style: decimal; padding-left: 1.5rem; margin-top: 0.75rem; margin-bottom: 0.75rem; }
                .dashboard-reading-content p { margin-bottom: 1rem; line-height: 1.75; }
            `}</style>
        </div>
    );
};

export default DashboardReading;
