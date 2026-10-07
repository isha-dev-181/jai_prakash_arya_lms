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
import FAQ from '../models/FAQ.js';
import User from '../models/user.js';

async function seedMasteryCourse() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in .env');
    }
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB successfully.');

    // 1. Find or create instructor
    let instructor = await User.findOne({ email: 'arpit.kabra@divyamfin.com' });
    if (!instructor) {
      instructor = await User.findOne({ role: { $in: ['admin', 'instructor'] } });
    }
    if (!instructor) {
      instructor = await User.create({
        name: 'CA Arpit Suresh Kabra',
        email: 'arpit.kabra@divyamfin.com',
        role: 'instructor',
        roles: 'instructor',
        password: 'Password123!',
        isVerified: true
      });
      console.log('Created instructor:', instructor.name);
    } else {
      await User.updateOne({ _id: instructor._id }, { $set: { name: 'CA Arpit Suresh Kabra' } });
      instructor.name = 'CA Arpit Suresh Kabra';
      console.log('Using instructor:', instructor.name, instructor._id);
    }

    // 2. Find or create Category
    let category = await CourseCategory.findOne({ slug: 'corporate-loans-credit-analysis' });
    if (!category) {
      category = await CourseCategory.findOne({ isDeleted: false });
    }
    if (!category) {
      category = await CourseCategory.create({
        name: 'Corporate Loans & Credit Analysis',
        slug: 'corporate-loans-credit-analysis',
        description: 'Professional training in corporate lending, credit appraisal, and risk underwriting.',
        isDeleted: false
      });
      console.log('Created category:', category.name);
    } else {
      await CourseCategory.updateOne({ _id: category._id }, { $set: { name: 'Corporate Loans & Credit Analysis', slug: 'corporate-loans-credit-analysis' } });
      category.name = 'Corporate Loans & Credit Analysis';
      console.log('Using category:', category.name, category._id);
    }

    const courseSlug = 'corporate-loan-and-credit-analysis-mastery-course';

    // 3. Upsert Course
    const courseData = {
      title: 'Corporate Loan and Credit Analysis Mastery Course',
      slug: courseSlug,
      subtitle: 'Live, Practitioner-Led Corporate Loan Structuring & Credit Analysis Training',
      shortDescription: 'This programme is designed for professionals seeking to enter or advance within Banking, Credit Analysis, Corporate Finance and Loan Advisory roles. It provides structured, practitioner-led instruction in how corporate loans are evaluated, structured and sanctioned by banks, together with the credit assessment techniques applied at the point of sanction.',
      description: 'A comprehensive live, instructor-led programme covering the assessment and structuring of Cash Credit, Overdraft, Letter of Credit, Bank Guarantee, Term Loans, Project Finance, and Loan Against Property / Lease Rental Discounting, together with CMA preparation, ratio analysis, and documented case studies. The programme is intended to ensure participants become capable of independently assessing a corporate loan proposal and presenting their assessment with confidence in a professional setting.',
      categoryId: category._id,
      instructorId: instructor._id,
      level: ['beginner', 'intermediate', 'advanced'],
      difficulty: 'medium',
      languages: ['English', 'हिन्दी'],
      price: 2999,
      salePrice: 99,
      currency: 'INR',
      duration: 750, // 12.5+ hours
      isPublished: true,
      isFeatured: true,
      popular: true,
      enrollmentType: 'paid',
      isLive: true,
      timeZone: 'IST',
      prerequisites: 'Foundational understanding of basic accounting or financial statements (P&L, Balance Sheet). No prior experience in corporate underwriting required.',
      learningOutcomes: [
        'Independently assess, structure and evaluate the eligibility of the principal corporate loan products',
        'Prepare and interpret a Credit Monitoring Arrangement (CMA) report',
        'Correctly apply the relationship between Maximum Permissible Bank Finance (MPBF) and Drawing Power (DP) in working capital assessment',
        'Determine the appropriate loan product for a given business circumstance, informed by documented approved and declined case studies',
        'Draft a short note, teaser , Credit appraisal memo (CAM) & conduct borrower interview with confidence',
        'Approach corporate banking, credit underwriting and loan advisory interviews with practical, domain-specific preparation'
      ],
      targetAudience: [
        'Retail Loan Professionals (Home Loan, Personal Loan, Auto Loan officers seeking to transition into Corporate Lending)',
        'Back-Office, Operations & Documentation Executives in Banks and NBFCs looking to enter front-line Credit/Risk roles',
        'Chartered Accountants, CMAs, CFA candidates, and MBA Finance graduates aiming for Corporate Banking & Credit Analyst careers',
        'Treasury, Finance & Accounts Managers in corporate entities dealing with bank finance',
        'Independent Financial Advisors, DSAs, and Loan Consultants looking to structure corporate loan deals',
        'Anyone seeking a structured, practical entry into Corporate Loan Syndication and Credit Underwriting'
      ],
      highlights: [
        '5 Live Interactive Sessions (12.5+ Hours) + 6 Months Recording Access',
        'Batch Commencement: 8th August 2026 (Sat & Sun, 10:00 AM – 12:30 PM IST)',
        'Real Worked Approved & Declined Case Studies from Institutional Banking',
        'Full Assessment Toolkit: CMA Model, MPBF Calculator, DSCR & CAM Templates',
        'Exclusive WhatsApp Community & Doubt Resolution with CA Arpit Suresh Kabra',
        'Verifiable Certificate of Completion from Divyam Fincap Services'
      ],
      requirements: [
        'Basic understanding of accounting and financial statements (P&L, Balance Sheet)',
        'No prior experience in corporate lending required — suitable for transitions and career starters'
      ],
      mentorName: 'CA Arpit Suresh Kabra',
      mentorTitle: 'Qualified Chartered Accountant & Former Corporate Banker',
      mentorDescription: 'Former banking professional with engagements across IDBI Capital, Edelweiss, ICICI Bank, and EPL Ltd. Executed loan transactions exceeding Rs. 15,000 Crore, oversaw CFO functions for organisations with revenue above Rs. 3,000 Crore, and managed treasury in excess of Rs. 300 Crore.',
      mentorAchievements: [
        'Executed loan transactions exceeding Rs. 15,000 Crore across PSU, private, foreign banks & NBFCs',
        'Overseen CFO functions for organisations with aggregate revenue exceeding Rs. 3,000 Crore',
        'Managed treasury and investments in excess of Rs. 300 Crore',
        'Pedigree includes IDBI Capital, Edelweiss, ICICI Bank, and EPL Ltd'
      ],
      faq: [
        {
          question: 'Will I get access to class recordings if I miss a live session?',
          answer: 'Yes. All registered participants receive access to high-definition recordings of every live session for 6 months, accessible anytime from your student dashboard.',
          category: 'course'
        },
        {
          question: 'What are the prerequisites for joining this programme?',
          answer: 'A foundational understanding of basic accounting or financial statements is helpful, but no prior experience in corporate credit underwriting is required. The programme builds from foundational concepts to advanced institutional assessment.',
          category: 'course'
        },
        {
          question: 'What is the batch schedule and timing?',
          answer: 'Sessions are held on Saturdays and Sundays from 10:00 AM to 12:30 PM IST over 5 live interactive sessions starting 8th August 2026.',
          category: 'course'
        },
        {
          question: 'How do I pay and confirm my enrolment?',
          answer: 'You can pay directly via UPI to 9820682991@kotak (Divyam Fincap Services) or through the secure checkout on our platform. Once paid, share the confirmation screenshot to arpit.kabra@divyamfin.com or WhatsApp +91 98206 82991.',
          category: 'purchase'
        },
        {
          question: 'Will I receive a certificate upon completion?',
          answer: 'Yes, upon completing the course requirements and attending the sessions, you will receive a verifiable Certificate of Completion in Corporate Loan and Credit Analysis from Divyam Fincap Services.',
          category: 'course'
        },
        {
          question: 'Can I attend the first session as a trial?',
          answer: 'Yes, you can register for the first introductory live session for a nominal fee of Rs. 99 only. If you decide to continue for the full mastery programme, you can upgrade seamlessly.',
          category: 'purchase'
        }
      ]
    };

    let course = await Course.findOne({ slug: courseSlug });
    if (course) {
      await Course.updateOne({ _id: course._id }, { $set: courseData });
      console.log('Updated existing course:', course._id);
    } else {
      course = await Course.create(courseData);
      console.log('Created new course:', course._id);
    }

    const courseId = course._id;

    // 4. Clean existing modules and lessons for this course
    const oldModules = await Module.find({ courseId });
    const oldModuleIds = oldModules.map(m => m._id);
    await Lesson.deleteMany({ moduleId: { $in: oldModuleIds } });
    await Module.deleteMany({ courseId });
    console.log('Cleaned old modules and lessons for course.');

    // 5. Build 11 Modules and their Lessons
    const modulesConfig = [
      {
        order: 1,
        title: 'Comprehensive Assessment of Key Corporate Loan Products',
        description: 'Mastering assessment mechanics, Drawing Power (DP) calculations, eligibility criteria, documentation, and risk parameters across the 10 principal corporate lending products.',
        lessons: [
          { title: 'Cash Credit (CC) Facility: Assessment, DP calculation, eligibility, Stock statement analysis', duration: 30, type: 'video-lesson' },
          { title: 'Overdraft (OD) Facility: Difference between CC and OD, assessment, security, DP calculation', duration: 25, type: 'video-lesson' },
          { title: 'Difference Between CC and OD: Assessment, security, margin, end-use', duration: 20, type: 'video-lesson' },
          { title: 'Stock and Book Debt Statements: Monthly submission analysis, drawing power calculation, identifying discrepancies, red flags', duration: 35, type: 'video-lesson' },
          { title: 'Letter of Credit (LC): Mechanism, LC limit assessment, Inland vs Foreign LC, documentation', duration: 30, type: 'video-lesson' },
          { title: 'Bank Guarantee (BG): Financial vs Performance BG, limit assessment, margin requirement, invoke conditions', duration: 25, type: 'video-lesson' },
          { title: 'Normal Capex Term Loans: Assessment, DSCR calculation, security, repayment schedule', duration: 30, type: 'video-lesson' },
          { title: 'Project Term Loans: Evaluation, project cost estimation, means of finance, debt-equity ratio, sensitivity analysis', duration: 40, type: 'video-lesson' },
          { title: 'Loan Against Property (LAP): Assessment, property valuation, LTV ratio, eligibility, documentation', duration: 25, type: 'video-lesson' },
          { title: 'Lease Rental Discounting (LRD): Mechanism, escrow mechanism, discounting factor, risk factors', duration: 25, type: 'video-lesson' }
        ]
      },
      {
        order: 2,
        title: 'Credit Monitoring Arrangement (CMA) Preparation',
        description: 'Step-by-step preparation, turnover method (Nayak Committee), MPBF method (Tandon Committee), working capital cycle analysis.',
        lessons: [
          { title: 'CMA Data Architecture & Preparation Workflow', duration: 35, type: 'video-lesson' },
          { title: 'Nayak Committee Turnover Method vs Tandon Committee MPBF Method', duration: 30, type: 'video-lesson' },
          { title: 'Working Capital Cycle & Operating Cycle Analysis', duration: 25, type: 'video-lesson' }
        ]
      },
      {
        order: 3,
        title: 'Financial Statement and Ratio Analysis for Lending',
        description: 'Balance Sheet & P&L analysis, critical ratios (Current Ratio, TOL/TNW, DSCR, ISCR, Debt-Equity), industry benchmarking.',
        lessons: [
          { title: 'Core Lending Ratios: Current Ratio, TOL/TNW, DSCR, ISCR & Debt-Equity', duration: 40, type: 'video-lesson' },
          { title: 'Balance Sheet & P&L Scrutiny for Corporate Underwriters', duration: 35, type: 'video-lesson' }
        ]
      },
      {
        order: 4,
        title: 'CMA vs. Actual Financials',
        description: 'Reconciling differences, identifying inflation of projections, stress testing.',
        lessons: [
          { title: 'Reconciliation of Projected CMA with Audited Financials', duration: 30, type: 'video-lesson' },
          { title: 'Detecting Projections Inflation & Stress Testing Techniques', duration: 30, type: 'video-lesson' }
        ]
      },
      {
        order: 5,
        title: 'MPBF vs. Drawing Power',
        description: 'Critical distinction, application in credit sanctioning, real-world examples.',
        lessons: [
          { title: 'MPBF vs DP: Practical Distinction & Application in Credit Sanctioning', duration: 35, type: 'video-lesson' }
        ]
      },
      {
        order: 6,
        title: 'Real Case Studies',
        description: 'Documented analysis of approved and declined/rejected loan proposals across various sectors.',
        lessons: [
          { title: 'Documented Analysis of Approved Corporate Loan Proposals', duration: 45, type: 'video-lesson' },
          { title: 'Deep-Dive into Declined & Rejected Proposals: Why Sanctions Fail', duration: 45, type: 'video-lesson' }
        ]
      },
      {
        order: 7,
        title: 'Financial Teasers & Credit Appraisal Memo (CAM)',
        description: 'Structure, key components, drafting a professional teaser & CAM.',
        lessons: [
          { title: 'Drafting Institutional Financial Teasers & Executive Summaries', duration: 30, type: 'video-lesson' },
          { title: 'Credit Appraisal Memo (CAM) Structure, Covenant Drafting & Submission', duration: 40, type: 'video-lesson' }
        ]
      },
      {
        order: 8,
        title: 'Credit Rating Process',
        description: 'Internal rating models, external credit rating, impact on loan pricing and sanctioning.',
        lessons: [
          { title: 'Internal Bank Scoring Models vs External Credit Ratings', duration: 30, type: 'video-lesson' },
          { title: 'Credit Rating Migration & Pricing Grid Impact', duration: 25, type: 'video-lesson' }
        ]
      },
      {
        order: 9,
        title: 'Post-Sanction Process',
        description: 'Documentation, security creation, charge creation (ROC), disbursement conditions, covenant monitoring.',
        lessons: [
          { title: 'Security Creation, Hypothecation & ROC Charge Creation (CHG-1)', duration: 30, type: 'video-lesson' },
          { title: 'Disbursement Conditions Precedent (CP) & Ongoing Covenant Monitoring', duration: 30, type: 'video-lesson' }
        ]
      },
      {
        order: 10,
        title: 'Red Flags and Early Warning Signals',
        description: 'Detecting fraud, fund diversion, wilful default indicators, forensic audit triggers.',
        lessons: [
          { title: 'Early Warning Signals (EWS) & Forensic Indicators of Fund Diversion', duration: 35, type: 'video-lesson' },
          { title: 'Wilful Default Checks & Red Flag Resolution', duration: 30, type: 'video-lesson' }
        ]
      },
      {
        order: 11,
        title: 'Loan Structuring',
        description: 'Optimal mix of fund-based and non-fund-based limits, multi-banking vs consortium lending, term loan vs working capital balance.',
        lessons: [
          { title: 'Optimal Limit Structuring: Fund-Based vs Non-Fund-Based Mix', duration: 35, type: 'video-lesson' },
          { title: 'Consortium Lending, Multiple Banking Arrangements & Security Sharing', duration: 35, type: 'video-lesson' }
        ]
      }
    ];

    const createdModuleIds = [];
    let totalLessonsCount = 0;

    for (const mConfig of modulesConfig) {
      const moduleDoc = await Module.create({
        courseId: courseId,
        title: mConfig.title,
        description: mConfig.description,
        order: mConfig.order,
        isPublished: true,
        lessons: []
      });

      const lessonIds = [];
      let lOrder = 1;
      for (const lConfig of mConfig.lessons) {
        const lessonDoc = await Lesson.create({
          title: lConfig.title,
          description: lConfig.title,
          type: lConfig.type || 'video-lesson',
          duration: lConfig.duration || 30,
          moduleId: moduleDoc._id,
          section: courseId,
          order: lOrder++,
          language: 'English',
          accessibility: 'paid',
          isActive: true
        });
        lessonIds.push(lessonDoc._id);
        totalLessonsCount++;
      }

      moduleDoc.lessons = lessonIds;
      await moduleDoc.save();
      createdModuleIds.push(moduleDoc._id);
    }

    // 6. Update Course with modules array & totalLessons
    await Course.updateOne(
      { _id: courseId },
      {
        $set: {
          modules: createdModuleIds,
          totalLessons: totalLessonsCount
        }
      }
    );
    console.log(`Created ${createdModuleIds.length} modules and ${totalLessonsCount} lessons.`);

    // 7. Upsert Course Plans
    await CoursePlan.deleteMany({ courseId });
    await CoursePlan.insertMany([
      {
        courseId: courseId,
        name: 'Full Mastery Programme',
        price: 2999,
        salePrice: 2999,
        description: 'Full 5 live interactive sessions, 6 months recording access, case study pack, assessment templates, WhatsApp community & certificate of completion.',
        durationType: 'Month',
        duration: 6,
        status: 'active'
      },
      {
        courseId: courseId,
        name: 'First Live Session Trial',
        price: 99,
        salePrice: 99,
        description: 'Trial access to the first live interactive session. Test the practitioner quality before committing to the full programme.',
        durationType: 'Month',
        duration: 1,
        status: 'active'
      }
    ]);
    console.log('Created Course Plans.');

    // 8. Upsert FAQs
    await FAQ.deleteMany({ courseId });
    const faqsToInsert = courseData.faq.map((f, idx) => ({
      courseId: courseId,
      question: f.question,
      answer: f.answer,
      category: f.category || 'course',
      isPublic: true,
      sortOrder: idx + 1
    }));
    await FAQ.insertMany(faqsToInsert);
    console.log(`Created ${faqsToInsert.length} FAQs in FAQ collection.`);

    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedMasteryCourse();
