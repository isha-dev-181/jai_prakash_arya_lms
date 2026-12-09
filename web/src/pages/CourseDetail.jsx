import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourseDetail } from '../redux/slices/courseSlice'

const PROPOSED_PROGRAMS_BY_SLUG = {
  'life-coaching-and-personal-growth': {
    title: 'Life Coaching & Personal Growth',
    slug: 'life-coaching-and-personal-growth',
    category: { name: 'Life Coaching & Personal Growth' },
    shortDescription: 'Build self-awareness, goal clarity, self-belief, daily discipline, resilience, and a structured personal action plan.',
    description: 'A guided personal growth program designed to help students, youth, and professionals understand their core strengths, overcome self-doubt, build positive habits, and create a practical roadmap for meaningful life progress.',
    isDraftOutline: true,
    learningOutcomes: [
      'Develop deep self-awareness and clarity around personal values and strengths',
      'Set meaningful short-term and long-term goals with actionable milestones',
      'Build authentic self-belief and replace hesitation with a growth mindset',
      'Establish daily discipline, time management, and distraction control',
      'Strengthen emotional resilience and responsible decision-making'
    ],
    targetAudience: [
      'College and university students seeking personal direction',
      'Young adults navigating academic or early-career transitions',
      'Working professionals looking to build consistency and confidence',
      'Anyone committed to structured self-improvement'
    ],
    modules: [
      {
        _id: 'm1',
        title: 'Understanding Yourself',
        description: 'Self-awareness, personal identity, strengths, challenges, values, and aspirations.',
        lessons: [
          { _id: 'l1', title: 'Self-awareness and personal identity' },
          { _id: 'l2', title: 'Understanding strengths and challenges' },
          { _id: 'l3', title: 'Identifying personal values' },
          { _id: 'l4', title: 'Understanding personal aspirations' }
        ]
      },
      {
        _id: 'm2',
        title: 'Goal Setting and Life Direction',
        description: 'Defining meaningful goals and converting them into measurable, actionable steps.',
        lessons: [
          { _id: 'l5', title: 'Defining meaningful goals' },
          { _id: 'l6', title: 'Short-term and long-term planning' },
          { _id: 'l7', title: 'Turning goals into actionable steps' },
          { _id: 'l8', title: 'Measuring personal progress' }
        ]
      },
      {
        _id: 'm3',
        title: 'Confidence and Self-Belief',
        description: 'Overcoming hesitation and cultivating constructive self-talk and a growth mindset.',
        lessons: [
          { _id: 'l9', title: 'Developing self-confidence' },
          { _id: 'l10', title: 'Overcoming hesitation' },
          { _id: 'l11', title: 'Positive self-talk' },
          { _id: 'l12', title: 'Building a growth mindset' }
        ]
      },
      {
        _id: 'm4',
        title: 'Discipline and Consistency',
        description: 'Forming positive daily habits, managing distractions, and sustaining momentum.',
        lessons: [
          { _id: 'l13', title: 'Developing positive habits' },
          { _id: 'l14', title: 'Time management' },
          { _id: 'l15', title: 'Managing distractions' },
          { _id: 'l16', title: 'Maintaining consistency' }
        ]
      },
      {
        _id: 'm5',
        title: 'Resilience and Decision Making',
        description: 'Practical problem-solving, handling setbacks, and responsible choices.',
        lessons: [
          { _id: 'l17', title: 'Handling challenges' },
          { _id: 'l18', title: 'Practical problem-solving' },
          { _id: 'l19', title: 'Responsible decision-making' },
          { _id: 'l20', title: 'Learning from experiences' }
        ]
      },
      {
        _id: 'm6',
        title: 'Personal Action Plan',
        description: 'Reviewing progress and building a personal development roadmap.',
        lessons: [
          { _id: 'l21', title: 'Reviewing personal progress' },
          { _id: 'l22', title: 'Creating an individual development roadmap' },
          { _id: 'l23', title: 'Setting future milestones' }
        ]
      }
    ]
  },
  'career-development-and-academic-guidance': {
    title: 'Career Development & Academic Guidance',
    slug: 'career-development-and-academic-guidance',
    category: { name: 'Career Development & Academic Guidance' },
    shortDescription: 'Explore career opportunities, identify core strengths, plan academic milestones, and prepare confidently for interviews.',
    description: 'A practical program guiding students and graduates from academic planning to career research, communication, and interview readiness.',
    isDraftOutline: true,
    modules: [
      { _id: 'm1', title: 'Understanding Career Opportunities', description: 'Exploring pathways across academia, public service, and industry.', lessons: [] },
      { _id: 'm2', title: 'Identifying Interests and Strengths', description: 'Aligning personal aptitude with long-term career fit.', lessons: [] },
      { _id: 'm3', title: 'Academic Planning and Goal Setting', description: 'Structuring degrees, certifications, and study milestones.', lessons: [] },
      { _id: 'm4', title: 'Career Research and Decision Making', description: 'Evaluating roles, requirements, and realistic timelines.', lessons: [] },
      { _id: 'm5', title: 'Communication and Interview Preparation', description: 'Presenting qualifications and mindset with clarity.', lessons: [] },
      { _id: 'm6', title: 'Personal Career Development Roadmap', description: 'Building a step-by-step transition action plan.', lessons: [] }
    ]
  },
  'youth-development-and-personality-development': {
    title: 'Youth Development & Personality Development',
    slug: 'youth-development-and-personality-development',
    category: { name: 'Youth Development & Personality Development' },
    shortDescription: 'Cultivate self-confidence, personal identity, responsibility, positive habits, teamwork, and community participation.',
    description: 'Rooted in years of youth coordination experience, this program empowers young learners to build character, responsibility, and collaborative leadership.',
    isDraftOutline: true,
    modules: [
      { _id: 'm1', title: 'Understanding Youth Development', description: 'Role of youth energy, purpose, and social awareness.', lessons: [] },
      { _id: 'm2', title: 'Self-Confidence and Personal Identity', description: 'Building inner assurance and authentic presence.', lessons: [] },
      { _id: 'm3', title: 'Leadership and Responsibility', description: 'Taking initiative and owning outcomes.', lessons: [] },
      { _id: 'm4', title: 'Discipline and Positive Habits', description: 'Structuring daily habits for long-term growth.', lessons: [] },
      { _id: 'm5', title: 'Teamwork and Community Participation', description: 'Collaborating effectively in groups and civic initiatives.', lessons: [] },
      { _id: 'm6', title: 'Personal and Social Development', description: 'Integrating personal excellence with social contribution.', lessons: [] }
    ]
  },
  'leadership-and-confidence-building': {
    title: 'Leadership & Confidence Building',
    slug: 'leadership-and-confidence-building',
    category: { name: 'Leadership & Confidence Building' },
    shortDescription: 'Master leadership qualities, decision-making, team collaboration, conflict management, and a personal leadership roadmap.',
    description: 'Develop practical leadership judgement, team coordination, and calm conflict resolution for academic, institutional, and professional settings.',
    isDraftOutline: true,
    modules: [
      { _id: 'm1', title: 'Introduction to Leadership', description: 'Core principles of purposeful, ethical leadership.', lessons: [] },
      { _id: 'm2', title: 'Leadership Qualities and Responsibility', description: 'Integrity, accountability, and leading by example.', lessons: [] },
      { _id: 'm3', title: 'Decision Making and Problem Solving', description: 'Evaluating options calmly under pressure.', lessons: [] },
      { _id: 'm4', title: 'Team Management and Collaboration', description: 'Motivating peers and aligning shared goals.', lessons: [] },
      { _id: 'm5', title: 'Communication and Conflict Management', description: 'Listening actively and resolving disagreements constructively.', lessons: [] },
      { _id: 'm6', title: 'Developing a Personal Leadership Roadmap', description: 'Setting measurable leadership practice goals.', lessons: [] }
    ]
  },
  'communication-and-public-speaking': {
    title: 'Communication & Public Speaking',
    slug: 'communication-and-public-speaking',
    category: { name: 'Communication & Public Speaking' },
    shortDescription: 'Strengthen verbal and non-verbal communication, presentation structure, stage confidence, and audience engagement.',
    description: 'Overcome stage hesitation and learn how to structure, deliver, and engage audiences with clarity and poise.',
    isDraftOutline: true,
    modules: [
      { _id: 'm1', title: 'Fundamentals of Communication', description: 'Clarity of thought, active listening, and purpose.', lessons: [] },
      { _id: 'm2', title: 'Verbal and Non-Verbal Communication', description: 'Voice modulation, posture, eye contact, and presence.', lessons: [] },
      { _id: 'm3', title: 'Public Speaking Fundamentals', description: 'Managing stage fear and preparing effectively.', lessons: [] },
      { _id: 'm4', title: 'Presentation Structure and Delivery', description: 'Opening strong, organizing ideas, and memorable closings.', lessons: [] },
      { _id: 'm5', title: 'Confidence and Audience Engagement', description: 'Connecting with listeners and handling Q&A.', lessons: [] },
      { _id: 'm6', title: 'Practical Speaking Exercises and Feedback', description: 'Guided practice for continuous improvement.', lessons: [] }
    ]
  },
  'political-science-and-civic-awareness': {
    title: 'Political Science & Civic Awareness',
    slug: 'political-science-and-civic-awareness',
    category: { name: 'Political Science & Civic Awareness' },
    shortDescription: 'Understand democracy, constitutional values, political institutions, governance, critical thinking, and civic responsibility.',
    description: 'Taught by an Assistant Professor & PhD in Political Science, this program builds foundational civic literacy, constitutional understanding, and critical analysis.',
    isDraftOutline: true,
    modules: [
      { _id: 'm1', title: 'Introduction to Political Science', description: 'Key concepts, state, society, and political thought.', lessons: [] },
      { _id: 'm2', title: 'Democracy and Constitutional Values', description: 'Rights, duties, justice, liberty, and equality.', lessons: [] },
      { _id: 'm3', title: 'Citizenship and Civic Responsibility', description: 'Informed participation in democratic life.', lessons: [] },
      { _id: 'm4', title: 'Political Institutions and Governance', description: 'How legislative, executive, and local institutions function.', lessons: [] },
      { _id: 'm5', title: 'Critical Thinking and Public Affairs', description: 'Evaluating policy and public discourse objectively.', lessons: [] },
      { _id: 'm6', title: 'Social Participation and Responsible Citizenship', description: 'Contributing constructively to community life.', lessons: [] }
    ]
  },
  'educational-consulting-and-student-success': {
    title: 'Educational Consulting & Student Success',
    slug: 'educational-consulting-and-student-success',
    category: { name: 'Educational Consulting' },
    shortDescription: 'Develop effective study strategies, academic discipline, time management, research habits, and a personal improvement plan.',
    description: 'Equip students with structured study methods, research discipline, and guided academic planning for sustained success.',
    isDraftOutline: true,
    modules: [
      { _id: 'm1', title: 'Understanding Academic Goals', description: 'Clarifying educational priorities and outcomes.', lessons: [] },
      { _id: 'm2', title: 'Learning Strategies and Study Planning', description: 'Active reading, note-taking, and revision cycles.', lessons: [] },
      { _id: 'm3', title: 'Academic Discipline and Time Management', description: 'Balancing coursework, exams, and personal growth.', lessons: [] },
      { _id: 'm4', title: 'Research and Critical Thinking', description: 'Evaluating sources and structuring analytical writing.', lessons: [] },
      { _id: 'm5', title: 'Student Development and Guidance', description: 'Navigating academic challenges with mentoring support.', lessons: [] },
      { _id: 'm6', title: 'Personal Academic Improvement Plan', description: 'Creating a semester-by-semester success roadmap.', lessons: [] }
    ]
  }
}

const DEFAULT_FALLBACK = PROPOSED_PROGRAMS_BY_SLUG['life-coaching-and-personal-growth']

const CourseDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentCourse, loading } = useSelector((state) => state.courses)
  const [expandedModules, setExpandedModules] = useState(new Set([0]))

  useEffect(() => {
    window.scrollTo(0, 0)
    if (id) {
      dispatch(fetchCourseDetail(id))
    }
  }, [id, dispatch])

  const fallback = PROPOSED_PROGRAMS_BY_SLUG[id] || DEFAULT_FALLBACK
  const course = currentCourse && (currentCourse.slug === id || currentCourse._id === id) ? currentCourse : fallback

  const modules = course.modules?.length > 0 ? course.modules : fallback.modules
  const learningOutcomes = course.learningOutcomes?.length > 0 ? course.learningOutcomes : DEFAULT_FALLBACK.learningOutcomes
  const targetAudience = course.targetAudience?.length > 0 ? course.targetAudience : DEFAULT_FALLBACK.targetAudience

  const numPrice = typeof course.price === 'number' ? course.price : parseFloat(course.price)
  const hasPrice = !Number.isNaN(numPrice) && numPrice > 0

  const toggleModule = (idx) => {
    setExpandedModules((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const relatedPrograms = Object.values(PROPOSED_PROGRAMS_BY_SLUG)
    .filter((p) => p.slug !== course.slug)
    .slice(0, 3)

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#344054] pt-32 sm:pt-36 pb-24 font-inter selection:bg-[#0B315B] selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 space-y-10">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[#14559A]">
          <Link to="/courses" className="hover:text-[#0B315B] hover:underline">Programs</Link>
          <span>/</span>
          <span className="text-[#0B315B]">{course.title}</span>
        </div>

        {/* Hero Summary Card */}
        <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#F3F6FB] text-[#0B315B] border border-[#0B315B]/15">
                {course.category?.name || 'Program'}
              </span>
              {course.isDraftOutline && (
                <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#D6A63D]/20 text-[#0B315B]">
                  Proposed Curriculum Outline (Draft)
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-[#0B315B] tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-sm sm:text-base text-[#344054] leading-relaxed">
              {course.description || course.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-semibold text-[#0B315B]">
              <span>Instructor: <strong className="text-[#14559A]">Dr. Jai Prakash Arya</strong></span>
              <span>Modules: <strong className="text-[#14559A]">{modules.length}</strong></span>
              {course.duration && <span>Duration: <strong className="text-[#14559A]">{course.duration}</strong></span>}
            </div>
          </div>

          {/* Right Enrollment / Enquiry Box */}
          <div className="lg:col-span-4 bg-[#F3F6FB] border border-[#0B315B]/10 rounded-2xl p-6 space-y-4">
            {hasPrice ? (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#14559A] block">Program Fee</span>
                <p className="text-3xl font-black text-[#0B315B] mt-1">₹{numPrice.toLocaleString('en-IN')}</p>
              </div>
            ) : (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#14559A] block">Program Access</span>
                <p className="text-base font-bold text-[#0B315B] mt-1">Curriculum Outline &amp; Mentoring Enquiry</p>
              </div>
            )}

            {hasPrice && currentCourse?._id ? (
              <button
                type="button"
                onClick={() => navigate(`/checkout?course_id=${currentCourse._id}`, { state: { course: currentCourse } })}
                className="w-full py-3.5 px-6 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
              >
                Enroll Now →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-book-consultation', { detail: { service: course.title } }))}
                className="w-full py-3.5 px-6 rounded-full bg-[#0B315B] hover:bg-[#14559A] text-white font-bold text-xs sm:text-sm tracking-wide transition-colors cursor-pointer"
              >
                Enquire / Book Session →
              </button>
            )}

            <Link
              to="/contact"
              className="block w-full py-3 px-6 rounded-full bg-white border-2 border-[#D6A63D] text-[#0B315B] hover:bg-[#F3F6FB] font-bold text-xs text-center tracking-wide transition-colors"
            >
              Contact Mentoring Desk
            </Link>
          </div>
        </section>

        {/* Learning Objectives & Who Should Join */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl font-black text-[#0B315B]">Learning Objectives &amp; Skills</h2>
            <ul className="space-y-2.5">
              {learningOutcomes.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#344054]">
                  <span className="w-5 h-5 rounded-full bg-[#0B315B] text-[#D6A63D] flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl font-black text-[#0B315B]">Who Should Join?</h2>
            <ul className="space-y-2.5">
              {targetAudience.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#344054]">
                  <span className="w-2 h-2 rounded-full bg-[#D6A63D] shrink-0 mt-2" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Expandable Curriculum */}
        <section className="bg-white border border-[#0B315B]/10 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Curriculum Structure</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B315B]">Modules &amp; Lessons</h2>
          </div>

          {loading ? (
            <p className="text-sm text-[#14559A] font-semibold animate-pulse">Loading curriculum...</p>
          ) : (
            <div className="space-y-3.5">
              {modules.map((mod, idx) => {
                const isOpen = expandedModules.has(idx)
                return (
                  <div key={mod._id || idx} className="border border-[#0B315B]/12 rounded-2xl overflow-hidden bg-[#F3F6FB]/60">
                    <button
                      type="button"
                      onClick={() => toggleModule(idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#F3F6FB] transition-colors"
                    >
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#14559A] block">
                          Module {idx + 1}
                        </span>
                        <h3 className="text-base font-bold text-[#0B315B]">{mod.title}</h3>
                      </div>
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${isOpen ? 'bg-[#0B315B] text-[#D6A63D] rotate-180' : 'bg-white text-[#0B315B]'}`}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 bg-white border-t border-[#0B315B]/10 space-y-3">
                        {mod.description && <p className="text-xs sm:text-sm text-[#344054]">{mod.description}</p>}
                        {mod.lessons && mod.lessons.length > 0 ? (
                          <ul className="space-y-2 pt-1">
                            {mod.lessons.map((lesson, lIdx) => (
                              <li key={lesson._id || lIdx} className="flex items-center gap-2.5 text-xs sm:text-sm text-[#0B315B] font-medium bg-[#F3F6FB] px-3.5 py-2.5 rounded-xl">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#D6A63D] shrink-0" />
                                <span>{lesson.title}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-slate-500 italic">Lesson materials are being finalized by Dr. Jai Prakash Arya.</p>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Instructor Profile */}
        <section className="bg-gradient-to-br from-[#0B315B] to-[#14559A] rounded-3xl p-6 sm:p-10 text-white space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#D6A63D]">Instructor Profile</span>
          <h2 className="text-2xl font-black">Dr. Jai Prakash Arya</h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-3xl">
            Life Coach &amp; Leadership Mentor | Assistant Professor of Political Science (PhD, 2020) | Former Officiating Principal &amp; District Youth Coordinator (Nehru Yuva Kendra) with 25+ years of experience in education and youth development.
          </p>
          <Link to="/about" className="inline-block text-xs font-bold text-[#D6A63D] hover:underline pt-1">
            View Full Profile →
          </Link>
        </section>

        {/* Related Programs */}
        <section className="space-y-5">
          <h2 className="text-2xl font-black text-[#0B315B]">Related Programs</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedPrograms.map((rel) => (
              <Link
                key={rel.slug}
                to={`/course-detail/${rel.slug}`}
                className="bg-white border border-[#0B315B]/10 hover:border-[#D6A63D] rounded-2xl p-5 space-y-2 shadow-2xs transition-all"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#14559A]">{rel.category.name}</span>
                <h3 className="text-base font-bold text-[#0B315B]">{rel.title}</h3>
                <p className="text-xs text-[#344054] line-clamp-2">{rel.shortDescription}</p>
              </Link>
            ))}
          </div>
        </section>

      </div>
    </div>
  )
}

export default CourseDetail
