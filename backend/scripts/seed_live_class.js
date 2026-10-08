import 'dotenv/config';
import mongoose from 'mongoose';
import ZoomMeeting from '../models/ZoomMeeting.js';
import Course from '../models/Course.js';
import User from '../models/user.js';

async function seedLiveClass() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB successfully.');

        // Find an existing course and admin user if available
        const course = await Course.findOne({}).lean();
        const admin = await User.findOne({ role: 'admin' }).lean();

        console.log('Course found:', course ? `${course.title} (${course._id})` : 'None');
        console.log('Admin found:', admin ? `${admin.email} (${admin._id})` : 'None');

        // Check if a seeded live class already exists to avoid duplicates or remove previous mock
        const existingMeeting = await ZoomMeeting.findOne({ meeting_id: '87654321098' });
        if (existingMeeting) {
            console.log('Removing previously seeded live class with ID 87654321098...');
            await ZoomMeeting.deleteOne({ _id: existingMeeting._id });
        }

        // Live class starting 10 minutes ago, lasting 180 minutes so it is currently active and joinable
        const startTime = new Date(Date.now() - 10 * 60 * 1000);

        const liveClassData = {
            topic: 'Live Masterclass: Corporate Loan & Credit Analysis in Practice',
            type: 2,
            start_time: startTime,
            duration: 180,
            timezone: 'Asia/Kolkata',
            password: 'divyamlive123',
            agenda: 'Interactive deep-dive into credit underwriting, balance sheet analysis, and live Q&A session.',
            meeting_id: '87654321098',
            join_url: 'https://us05web.zoom.us/j/87654321098?pwd=divyamlive123',
            start_url: 'https://us05web.zoom.us/s/87654321098?zak=liveclasshosttoken',
            createdBy: admin ? admin._id : undefined,
            courseId: course ? course._id : undefined,
            isRecurring: false,
        };

        const createdMeeting = await ZoomMeeting.create(liveClassData);

        console.log('\n=============================================');
        console.log('✅ Live Class Data Seeded Successfully!');
        console.log('=============================================');
        console.log('Document ID:  ', createdMeeting._id.toString());
        console.log('Topic:        ', createdMeeting.topic);
        console.log('Meeting ID:   ', createdMeeting.meeting_id);
        console.log('Start Time:   ', createdMeeting.start_time.toISOString());
        console.log('Duration:     ', createdMeeting.duration, 'minutes');
        console.log('Password:     ', createdMeeting.password);
        console.log('Course ID:    ', createdMeeting.courseId?.toString() || 'None');
        console.log('Join URL:     ', createdMeeting.join_url);
        console.log('=============================================\n');

    } catch (error) {
        console.error('Error seeding live class:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
}

seedLiveClass();
