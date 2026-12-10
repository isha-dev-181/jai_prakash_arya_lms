import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import Course from '../models/Course.js';
import Module from '../models/Module.js';
import Lesson from '../models/Lesson.js';
import CourseCategory from '../models/CourseCategory.js';
import CoursePlan from '../models/CoursePlan.js';
import User from '../models/user.js';

const COURSES_SEED = [
  {
    slug: 'life-coaching-and-personal-growth',
    title: 'Life Coaching & Personal Growth',
    subtitle: 'Build Self-Awareness, Discipline & a Practical Personal Action Plan',
    categoryName: 'Personal Growth',
    categorySlug: 'personal-growth',
    banner: '/images/mentoring-session.jpg',
    price: 2999,
    salePrice: 1499,
    duration: 360,
    isFeatured: true,
    coursePosition: 1,
    shortDescription:
      'Build self-awareness, goal clarity, self-belief, daily discipline, resilience, and a structured personal action plan.',
    description:
      'A guided personal growth program designed to help students, youth, and professionals understand their core strengths, overcome self-doubt, build positive habits, and create a practical roadmap for meaningful life progress.',
    learningOutcomes: [
      'Develop deep self-awareness around personal values and strengths',
      'Set meaningful short-term and long-term goals with clear milestones',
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
        title: 'Understanding Yourself & Core Values',
        description: 'Self-awareness, personal identity, strengths, challenges, and aspirations.',
        lessons: [
          'Self-awareness and personal identity',
          'Identifying personal strengths and blind spots',
          'Clarifying core values and life priorities'
        ]
      },
      {
        title: 'Goal Setting & Life Direction',
        description: 'Converting broad ambitions into measurable, actionable steps.',
        lessons: [
          'Defining meaningful short-term and long-term goals',
          'Turning goals into weekly action milestones',
          'Tracking and reviewing personal progress'
        ]
      },
      {
        title: 'Confidence, Discipline & Action Plan',
        description: 'Building positive daily habits, resilience, and a personal roadmap.',
        lessons: [
          'Overcoming hesitation with constructive self-talk',
          'Daily routines, focus, and distraction management',
          'Creating your 90-day personal development roadmap'
        ]
      }
    ],
    plans: [
      {
        name: 'Standard Access',
        price: 2999,
        salePrice: 1499,
        durationType: 'Month',
        duration: 3,
        description: 'Full access to all modules, reflection worksheets, and completion certificate.'
      },
      {
        name: 'Mentorship Plus',
        price: 4999,
        salePrice: 2999,
        durationType: 'Month',
        duration: 6,
        description: 'Extended 6-month access with guided Q&A sessions and personal roadmap review.'
      }
    ]
  },
  {
    slug: 'career-development-and-academic-guidance',
    title: 'Career Development & Academic Guidance',
    subtitle: 'Align Your Academic Path With Long-Term Career Readiness',
    categoryName: 'Career Clarity',
    categorySlug: 'career-clarity',
    banner: '/images/programs-workshop.jpg',
    price: 3499,
    salePrice: 1799,
    duration: 420,
    isFeatured: true,
    coursePosition: 2,
    shortDescription:
      'Explore career opportunities, identify core strengths, plan academic milestones, and prepare confidently for interviews.',
    description:
      'A practical program guiding students and graduates from academic planning to career research, communication, and interview readiness with structured mentoring.',
    learningOutcomes: [
      'Map personal aptitude and strengths to realistic career tracks',
      'Plan academic degrees, certifications, and competitive milestones',
      'Conduct structured career research and role evaluation',
      'Prepare confidently for academic and job interviews'
    ],
    targetAudience: [
      'Undergraduate and postgraduate students planning next steps',
      'Competitive exam and higher-studies aspirants',
      'Fresh graduates preparing for interviews and placements'
    ],
    modules: [
      {
        title: 'Exploring Career Pathways & Strengths',
        description: 'Aligning personal aptitude with academia, public service, and industry.',
        lessons: [
          'Mapping interests, skills, and career opportunities',
          'Evaluating roles and long-term growth paths'
        ]
      },
      {
        title: 'Academic Planning & Interview Readiness',
        description: 'Structuring milestones and presenting qualifications with clarity.',
        lessons: [
          'Building an academic and skill milestone calendar',
          'Structuring resumes, SOPs, and interview responses'
        ]
      }
    ],
    plans: [
      {
        name: 'Standard Access',
        price: 3499,
        salePrice: 1799,
        durationType: 'Month',
        duration: 3,
        description: 'Complete curriculum access with academic planning templates.'
      },
      {
        name: 'Career Pro',
        price: 5499,
        salePrice: 3299,
        durationType: 'Month',
        duration: 6,
        description: '6-month access including mock interview prep guides and mentoring.'
      }
    ]
  },
  {
    slug: 'youth-development-and-personality-development',
    title: 'Youth & Personality Development',
    subtitle: 'Cultivate Character, Identity & Purposeful Social Participation',
    categoryName: 'Youth Empowerment',
    categorySlug: 'youth-empowerment',
    banner: '/images/about-mentor.jpg',
    price: 2499,
    salePrice: 1299,
    duration: 300,
    isFeatured: true,
    coursePosition: 3,
    shortDescription:
      'Cultivate self-confidence, personal identity, responsibility, positive habits, teamwork, and community participation.',
    description:
      'Rooted in decades of youth coordination experience, this program empowers young learners to build character, responsibility, and collaborative leadership.',
    learningOutcomes: [
      'Strengthen personal identity, poise, and self-assurance',
      'Develop responsible daily habits and emotional maturity',
      'Collaborate effectively in teams and community initiatives'
    ],
    targetAudience: [
      'College youth, NSS/NYKS volunteers, and student leaders',
      'Young learners seeking holistic personality growth'
    ],
    modules: [
      {
        title: 'Self-Confidence & Personal Identity',
        description: 'Building inner assurance, values, and authentic presence.',
        lessons: [
          'Understanding youth energy and purposeful direction',
          'Developing self-confidence and positive habits'
        ]
      },
      {
        title: 'Teamwork & Community Leadership',
        description: 'Collaborating effectively in academic and civic groups.',
        lessons: [
          'Team communication and shared responsibility',
          'Participating in community and youth initiatives'
        ]
      }
    ],
    plans: [
      {
        name: 'Standard Access',
        price: 2499,
        salePrice: 1299,
        durationType: 'Month',
        duration: 3,
        description: '3-month full access to video lessons and personality exercises.'
      }
    ]
  },
  {
    slug: 'leadership-and-confidence-building',
    title: 'Leadership & Confidence Building',
    subtitle: 'Ethical Decision-Making, Team Alignment & Conflict Resolution',
    categoryName: 'Leadership',
    categorySlug: 'leadership',
    banner: '/card_img/why-us-image.jpg',
    price: 3999,
    salePrice: 1999,
    duration: 390,
    isFeatured: true,
    coursePosition: 4,
    shortDescription:
      'Master leadership qualities, decision-making, team collaboration, conflict management, and a personal leadership roadmap.',
    description:
      'Develop practical leadership judgement, team coordination, and calm conflict resolution for academic, institutional, and professional settings.',
    learningOutcomes: [
      'Lead peers with ethical clarity and accountability',
      'Make structured decisions calmly under pressure',
      'Resolve team conflicts constructively and align shared goals'
    ],
    targetAudience: [
      'Student council members, club leads, and aspiring managers',
      'Professionals stepping into team leadership roles'
    ],
    modules: [
      {
        title: 'Foundations of Purposeful Leadership',
        description: 'Integrity, accountability, and leading by example.',
        lessons: [
          'Core principles of ethical leadership',
          'Decision-making and structured problem-solving'
        ]
      },
      {
        title: 'Team Collaboration & Conflict Management',
        description: 'Listening actively and aligning diverse teams.',
        lessons: [
          'Motivating peers and delegating effectively',
          'Constructive conflict resolution frameworks'
        ]
      }
    ],
    plans: [
      {
        name: 'Standard Access',
        price: 3999,
        salePrice: 1999,
        durationType: 'Month',
        duration: 3,
        description: 'Full curriculum access with leadership case reflections.'
      },
      {
        name: 'Executive Track',
        price: 5999,
        salePrice: 3499,
        durationType: 'Month',
        duration: 6,
        description: '6-month access with leadership roadmap review.'
      }
    ]
  },
  {
    slug: 'communication-and-public-speaking',
    title: 'Communication & Public Speaking',
    subtitle: 'Master Stage Poise, Presentation Structure & Persuasive Delivery',
    categoryName: 'Communication',
    categorySlug: 'communication',
    banner: '/images/programs-workshop.jpg',
    price: 2999,
    salePrice: 1499,
    duration: 330,
    isFeatured: true,
    coursePosition: 5,
    shortDescription:
      'Strengthen verbal and non-verbal communication, presentation structure, stage confidence, and audience engagement.',
    description:
      'Overcome stage fear and learn how to structure speeches, academic presentations, and group discussions with clarity, voice control, and confidence.',
    learningOutcomes: [
      'Structure speeches and presentations for maximum clarity',
      'Control stage nervousness and project confident body language',
      'Engage audiences in seminars, interviews, and public forums'
    ],
    targetAudience: [
      'Students preparing for seminars, debates, and viva exams',
      'Professionals wanting stronger presentation and speaking presence'
    ],
    modules: [
      {
        title: 'Overcoming Stage Fear & Vocal Presence',
        description: 'Breathing, pacing, posture, and non-verbal confidence.',
        lessons: [
          'Managing stage anxiety with practical preparation',
          'Voice modulation, eye contact, and body language'
        ]
      },
      {
        title: 'Structuring Speeches & Presentations',
        description: 'Crafting compelling openings, clear arguments, and closings.',
        lessons: [
          'The 3-part speech structure for any audience',
          'Handling Q&A sessions with composure'
        ]
      }
    ],
    plans: [
      {
        name: 'Standard Access',
        price: 2999,
        salePrice: 1499,
        durationType: 'Month',
        duration: 3,
        description: '3-month access to speaking drills and presentation templates.'
      }
    ]
  },
  {
    slug: 'political-science-and-civic-awareness',
    title: 'Political Science & Civic Awareness',
    subtitle: 'Constitutional Values, Governance & Informed Citizenship',
    categoryName: 'Civic Awareness',
    categorySlug: 'civic-awareness',
    banner: '/images/mentoring-session.jpg',
    price: 2499,
    salePrice: 1199,
    duration: 360,
    isFeatured: true,
    coursePosition: 6,
    shortDescription:
      'Understand democracy, constitutional values, political institutions, governance, critical thinking, and civic responsibility.',
    description:
      'Guided by Dr. Jai Prakash Arya (PhD in Political Science), this program builds foundational clarity on constitutional democracy, public institutions, and active civic participation.',
    learningOutcomes: [
      'Understand constitutional principles, rights, and duties',
      'Analyze political institutions and governance processes',
      'Apply critical thinking to public policy and civic issues'
    ],
    targetAudience: [
      'Political science students and civil service aspirants',
      'Citizens and youth leaders seeking deeper civic literacy'
    ],
    modules: [
      {
        title: 'Constitutional Foundations & Democracy',
        description: 'Core constitutional values, rights, and democratic institutions.',
        lessons: [
          'Constitutional values and democratic governance',
          'Structure and role of public institutions'
        ]
      },
      {
        title: 'Civic Responsibility & Critical Thinking',
        description: 'Evaluating public policy and engaging constructively.',
        lessons: [
          'Analytical reading of civic and policy issues',
          'Responsible civic participation for youth'
        ]
      }
    ],
    plans: [
      {
        name: 'Standard Access',
        price: 2499,
        salePrice: 1199,
        durationType: 'Month',
        duration: 3,
        description: '3-month access to all lectures and reading notes.'
      }
    ]
  },
  {
    slug: 'educational-consulting-and-student-success',
    title: 'Educational Consulting & Student Success',
    subtitle: 'Study Discipline, Research Habits & Academic Excellence',
    categoryName: 'Educational Consulting',
    categorySlug: 'educational-consulting',
    banner: '/images/about-mentor.jpg',
    price: 2499,
    salePrice: 1299,
    duration: 300,
    isFeatured: false,
    coursePosition: 7,
    shortDescription:
      'Develop effective study strategies, academic discipline, time management, research habits, and a personal improvement plan.',
    description:
      'A structured academic success program helping students master note-taking, exam preparation, research discipline, and sustainable study routines.',
    learningOutcomes: [
      'Design a realistic weekly study and revision schedule',
      'Improve reading comprehension, note-making, and research habits',
      'Maintain academic consistency without burnout'
    ],
    targetAudience: [
      'School, college, and university students',
      'Learners aiming to improve academic focus and exam performance'
    ],
    modules: [
      {
        title: 'Study Systems & Time Management',
        description: 'Building sustainable routines and focus blocks.',
        lessons: [
          'Designing a high-focus weekly study timetable',
          'Active recall and structured note-taking'
        ]
      }
    ],
    plans: [
      {
        name: 'Standard Access',
        price: 2499,
        salePrice: 1299,
        durationType: 'Month',
        duration: 3,
        description: '3-month access to study planners and academic success modules.'
      }
    ]
  }
];

function buildLandingSections(course) {
  return [
    {
      id: `overview-${course.slug}`,
      type: 'overview',
      order: 0,
      sortOrder: 0,
      data: {
        show: true,
        subtitle: 'Program Overview',
        title: `About ${course.title}`,
        description: {
          blocks: [
            { type: 'paragraph', data: { text: course.description } },
            {
              type: 'paragraph',
              data: {
                text: 'Designed by Dr. Jai Prakash Arya, every module blends academic rigour with practical self-reflection exercises and real-world application.'
              }
            }
          ]
        },
        images: []
      }
    },
    {
      id: `comparison-${course.slug}`,
      type: 'comparison',
      order: 1,
      sortOrder: 1,
      data: {
        show: true,
        title: 'Traditional Study vs. Structured Mentoring',
        leftTitle: 'Unstructured Self-Study',
        rightTitle: 'Our Guided Program',
        leftPoints: [
          'Scattered information without a clear sequence',
          'Theory-heavy content with little practical application',
          'No structured accountability or personal roadmap'
        ],
        rightPoints: [
          'Step-by-step Six-Stage Growth Framework progression',
          'Actionable worksheets and real-life mentoring insights',
          'Clear milestones and a measurable personal action plan'
        ]
      }
    },
    {
      id: `benefits-${course.slug}`,
      type: 'benefits',
      order: 2,
      sortOrder: 2,
      data: {
        show: true,
        title: 'Key Program Benefits',
        points: course.learningOutcomes
      }
    },
    {
      id: `guarantee-${course.slug}`,
      type: 'guarantee',
      order: 3,
      sortOrder: 3,
      data: {
        show: true
      }
    }
  ];
}

async function seedJpaCourses() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in backend/.env');
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');

  // 1. Find or create Dr. Jai Prakash Arya instructor user
  let instructor = await User.findOne({ email: 'dr.arya@jpaacademy.in' });
  if (!instructor) {
    instructor = await User.create({
      fullName: 'Dr. Jai Prakash Arya',
      name: 'Dr. Jai Prakash Arya',
      email: 'dr.arya@jpaacademy.in',
      role: 'instructor',
      roles: 'instructor',
      password: 'Password123!',
      isVerified: true
    });
    console.log('Created instructor:', instructor.fullName);
  } else {
    console.log('Using instructor:', instructor.fullName || instructor.name);
  }

  for (const item of COURSES_SEED) {
    // 2. Upsert Category
    let category = await CourseCategory.findOne({ slug: item.categorySlug });
    if (!category) {
      category = await CourseCategory.create({
        name: item.categoryName,
        slug: item.categorySlug,
        description: `${item.categoryName} programs by Dr. Jai Prakash Arya`,
        isDeleted: false
      });
    }

    // 3. Upsert Course
    const existingCourse = await Course.findOne({ slug: item.slug });
    const landingPageSections = buildLandingSections(item);

    const courseFields = {
      title: item.title,
      subtitle: item.subtitle,
      slug: item.slug,
      shortDescription: item.shortDescription,
      description: item.description,
      thumbnail: item.banner,
      coverImage: item.banner,
      featuredImageBanner: item.banner,
      categoryId: category._id,
      instructorId: instructor._id,
      price: item.price,
      salePrice: item.salePrice,
      currency: 'INR',
      duration: item.duration,
      isPublished: true,
      isDeleted: false,
      isFeatured: item.isFeatured,
      coursePosition: item.coursePosition,
      enrollmentType: 'paid',
      level: ['beginner', 'intermediate'],
      languages: ['English', 'हिन्दी'],
      learningOutcomes: item.learningOutcomes,
      targetAudience: item.targetAudience,
      landingPageSections
    };

    let course;
    if (existingCourse) {
      course = await Course.findByIdAndUpdate(
        existingCourse._id,
        { $set: courseFields },
        { new: true }
      );
      console.log(`Updated course: ${course.title}`);
    } else {
      course = await Course.create(courseFields);
      console.log(`Created course: ${course.title}`);
    }

    // 4. Seed Modules & Lessons if course has no modules yet
    if (!course.modules || course.modules.length === 0) {
      const moduleIds = [];
      let totalLessons = 0;

      for (let mIdx = 0; mIdx < item.modules.length; mIdx++) {
        const modData = item.modules[mIdx];
        const modDoc = await Module.create({
          courseId: course._id,
          title: modData.title,
          description: modData.description,
          order: mIdx + 1,
          isPublished: true
        });

        const lessonIds = [];
        for (let lIdx = 0; lIdx < modData.lessons.length; lIdx++) {
          const lessonTitle = modData.lessons[lIdx];
          const lessonDoc = await Lesson.create({
            section: course._id,
            moduleId: modDoc._id,
            title: lessonTitle,
            description: `${lessonTitle} — structured lesson module.`,
            type: 'video',
            order: lIdx + 1,
            isPublished: true
          });
          lessonIds.push(lessonDoc._id);
          totalLessons++;
        }

        modDoc.lessons = lessonIds;
        await modDoc.save();
        moduleIds.push(modDoc._id);
      }

      course.modules = moduleIds;
      course.totalLessons = totalLessons;
      await course.save();
    }

    // 5. Seed CoursePlans if none exist for this course
    const existingPlansCount = await CoursePlan.countDocuments({ courseId: course._id });
    if (existingPlansCount === 0 && Array.isArray(item.plans)) {
      for (const plan of item.plans) {
        await CoursePlan.create({
          courseId: course._id,
          name: plan.name,
          price: plan.price,
          salePrice: plan.salePrice,
          description: plan.description,
          durationType: plan.durationType,
          duration: plan.duration,
          status: 'active'
        });
      }
      console.log(`  Added ${item.plans.length} plans for ${course.title}`);
    }
  }

  console.log('Seed completed successfully.');
  await mongoose.disconnect();
}

seedJpaCourses().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
