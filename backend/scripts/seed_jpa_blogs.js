import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import News from '../models/News.js';

const BLOGS_SEED = [
  {
    slug: 'six-stage-growth-framework-for-purposeful-leadership',
    title: 'How the Six-Stage Growth Framework Builds Purposeful Leaders',
    summary:
      'Discover how self-awareness, structured goal setting, daily discipline, and communication skills transform student uncertainty into confident leadership.',
    imageUrl: '/images/mentoring-session.jpg',
    categories: ['Leadership', 'Personal Growth'],
    tags: ['leadership', 'self-awareness', 'mentoring', 'growth-framework'],
    status: 'active',
    publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    stats: { views: 420, likes: 38 },
    content: {
      blocks: [
        {
          type: 'paragraph',
          data: {
            text: 'Across more than two decades of higher education teaching and grassroots youth coordination, one pattern stands out clearly: students rarely lack talent—what they often lack is a structured sequence for turning ambition into daily action.'
          }
        },
        {
          type: 'header',
          data: { text: '1. Start With Self-Awareness Before Setting Targets' }
        },
        {
          type: 'paragraph',
          data: {
            text: 'Before choosing a career track or competitive exam, learners need clarity on their natural strengths, core values, and long-term aspirations. When goals align with identity, consistency follows naturally.'
          }
        },
        {
          type: 'header',
          data: { text: '2. Convert Big Ambitions Into Daily Habits' }
        },
        {
          type: 'paragraph',
          data: {
            text: 'Motivation fluctuates, but positive daily routines compound steadily. Breaking long-term milestones into manageable weekly commitments builds confidence and resilience even during challenging phases.'
          }
        },
        {
          type: 'header',
          data: { text: '3. Lead Through Communication & Civic Responsibility' }
        },
        {
          type: 'paragraph',
          data: {
            text: 'True leadership is measured not only by personal success, but by how effectively you listen, articulate ideas, collaborate with peers, and contribute responsibly to society.'
          }
        }
      ]
    }
  },
  {
    slug: 'overcoming-stage-fear-and-speaking-with-clarity',
    title: 'Overcoming Stage Fear: Practical Habits for Confident Public Speaking',
    summary:
      'A step-by-step guide for college students and emerging professionals to structure speeches, manage stage anxiety, and engage any audience.',
    imageUrl: '/images/programs-workshop.jpg',
    categories: ['Communication', 'Public Speaking'],
    tags: ['public-speaking', 'confidence', 'communication'],
    status: 'active',
    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    stats: { views: 315, likes: 29 },
    content: {
      blocks: [
        {
          type: 'paragraph',
          data: {
            text: 'Public speaking anxiety is one of the most common barriers holding bright students back in seminars, viva exams, and job interviews. Yet confident speaking is not an inborn gift—it is a trainable skill.'
          }
        },
        {
          type: 'header',
          data: { text: 'Prepare Structure, Not Memorized Scripts' }
        },
        {
          type: 'paragraph',
          data: {
            text: 'Memorizing every word increases panic if you forget a line. Instead, organize your talk into a clear three-part flow: a compelling opening question or story, three key points with examples, and a crisp closing takeaway.'
          }
        },
        {
          type: 'header',
          data: { text: 'Pace, Posture, and Purposeful Pauses' }
        },
        {
          type: 'paragraph',
          data: {
            text: 'Slowing down your breathing before stepping up, maintaining steady eye contact, and pausing for two seconds after key points immediately conveys composure and authority.'
          }
        }
      ]
    }
  },
  {
    slug: 'academic-clarity-and-career-planning-for-students',
    title: 'Academic Clarity & Career Planning: Bridging College Study to Real Careers',
    summary:
      'How undergraduate and postgraduate learners can align coursework, skill-building, and mentorship for long-term career readiness.',
    imageUrl: '/images/about-mentor.jpg',
    categories: ['Career Clarity', 'Academic Guidance'],
    tags: ['career-guidance', 'students', 'academic-planning'],
    status: 'active',
    publishedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    stats: { views: 280, likes: 24 },
    content: {
      blocks: [
        {
          type: 'paragraph',
          data: {
            text: 'Many graduates wait until their final semester to think about career direction. Proactive academic planning turns every semester into a deliberate stepping stone.'
          }
        },
        {
          type: 'header',
          data: { text: 'Pair Core Subjects With Applied Skills' }
        },
        {
          type: 'paragraph',
          data: {
            text: 'Whether preparing for civil services, academia, corporate roles, or social leadership, pairing subject mastery with communication, research discipline, and interview readiness creates a decisive edge.'
          }
        }
      ]
    }
  },
  {
    slug: 'youth-empowerment-and-civic-awareness-in-india',
    title: 'Youth Empowerment & Civic Awareness: Building Responsible Citizens',
    summary:
      'Reflections from 25+ years of youth development and political science teaching on why constitutional literacy matters for young leaders.',
    imageUrl: '/images/mentoring-session.jpg',
    categories: ['Civic Awareness', 'Youth Empowerment'],
    tags: ['civic-awareness', 'youth', 'political-science'],
    status: 'active',
    publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    stats: { views: 245, likes: 21 },
    content: {
      blocks: [
        {
          type: 'paragraph',
          data: {
            text: 'Youth energy shapes the future of every community. When young citizens understand constitutional values, public institutions, and ethical participation, they move from passive observers to constructive nation-builders.'
          }
        },
        {
          type: 'header',
          data: { text: 'Critical Thinking Over Noise' }
        },
        {
          type: 'paragraph',
          data: {
            text: 'In an era of rapid information, civic education equips learners to evaluate policies thoughtfully, engage respectfully in dialogue, and lead local initiatives with integrity.'
          }
        }
      ]
    }
  },
  {
    slug: 'daily-discipline-and-positive-study-habits',
    title: 'Daily Discipline Over Motivation: 5 Habits for Consistent Student Growth',
    summary:
      'Practical time-management and focus strategies to stay consistent in your studies and personal development even when motivation dips.',
    imageUrl: '/images/programs-workshop.jpg',
    categories: ['Personal Growth', 'Student Success'],
    tags: ['discipline', 'habits', 'time-management'],
    status: 'active',
    publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    stats: { views: 198, likes: 19 },
    content: {
      blocks: [
        {
          type: 'paragraph',
          data: {
            text: 'Consistency is built through small, repeatable systems rather than occasional bursts of willpower. Setting fixed deep-study blocks, reducing phone distractions, and reviewing weekly progress keeps momentum alive.'
          }
        }
      ]
    }
  }
];

async function seedJpaBlogs() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in backend/.env');
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(mongoUri);
  console.log('Connected.');

  for (const item of BLOGS_SEED) {
    const doc = {
      ...item,
      articleTitle: item.title,
      author: { name: 'Dr. Jai Prakash Arya' },
      source: { name: 'Dr. Jai Prakash Arya Academy' },
      url: `https://jpaacademy.in/news/${item.slug}`,
      coverImage: item.imageUrl,
      language: 'en'
    };

    const existing = await News.findOne({ slug: item.slug });
    if (existing) {
      await News.findByIdAndUpdate(existing._id, { $set: doc }, { new: true });
      console.log(`Updated blog: ${item.title}`);
    } else {
      await News.create(doc);
      console.log(`Created blog: ${item.title}`);
    }
  }

  console.log('Blog seeding completed successfully.');
  await mongoose.disconnect();
}

seedJpaBlogs().catch((err) => {
  console.error('Blog seed failed:', err);
  process.exit(1);
});
