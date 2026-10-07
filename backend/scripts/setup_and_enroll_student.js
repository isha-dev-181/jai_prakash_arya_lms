import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import User from '../models/user.js';
import Course from '../models/Course.js';
import CourseEnrollment from '../models/CourseEnrollment.js';
import Enrollment from '../models/Enrollment.js';

async function setupAndEnrollStudent() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not defined in .env');
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB.');

    const studentEmail = 'student@divyamfincap.com';
    const plainPassword = 'Student@123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    // 1. Find or create Student User
    let user = await User.findOne({ email: studentEmail });
    if (user) {
      user.fullName = user.fullName || 'Student User';
      user.password = hashedPassword;
      user.role = 'student';
      user.is_verify = true;
      user.emailVerified = true;
      user.mobileVerified = true;
      user.isActive = true;
      user.status = 'active';
      user.skipDeviceApproval = true;
      user.isBanned = false;
      await user.save();
      console.log(`✅ Updated student user: ${studentEmail} (ID: ${user._id})`);
    } else {
      user = await User.create({
        fullName: 'Student User',
        email: studentEmail,
        password: hashedPassword,
        role: 'student',
        is_verify: true,
        emailVerified: true,
        mobileVerified: true,
        isActive: true,
        status: 'active',
        skipDeviceApproval: true,
        isBanned: false
      });
      console.log(`✅ Created student user: ${studentEmail} (ID: ${user._id})`);
    }

    // 2. Find Course
    let course = await Course.findOne({ slug: 'corporate-loan-and-credit-analysis-mastery-course' });
    if (!course) {
      course = await Course.findOne({ isPublished: true });
    }

    if (!course) {
      throw new Error('No course found in database to enroll student into.');
    }

    console.log(`📚 Target Course: "${course.title}" (ID: ${course._id})`);

    // 3. Upsert CourseEnrollment
    let courseEnrollment = await CourseEnrollment.findOne({
      userId: user._id,
      courseId: course._id
    });

    if (courseEnrollment) {
      courseEnrollment.type = 'course';
      courseEnrollment.accessType = 'lifetime';
      courseEnrollment.status = 'active';
      courseEnrollment.isWithdrawn = false;
      courseEnrollment.iscompleted = false;
      courseEnrollment.accessExpiry = null;
      await courseEnrollment.save();
      console.log(`✅ CourseEnrollment record updated to active.`);
    } else {
      courseEnrollment = await CourseEnrollment.create({
        userId: user._id,
        type: 'course',
        courseId: course._id,
        accessType: 'lifetime',
        status: 'active',
        enrollmentSource: 'admin',
        isWithdrawn: false,
        iscompleted: false,
        enrolledAt: new Date()
      });
      console.log(`✅ Created active CourseEnrollment record.`);
    }

    // 4. Upsert legacy Enrollment record if exists
    try {
      let legacyEnrollment = await Enrollment.findOne({
        userId: user._id,
        courseId: course._id
      });
      if (!legacyEnrollment) {
        await Enrollment.create({
          userId: user._id,
          courseId: course._id,
          isActive: true,
          accessStart: new Date()
        });
        console.log(`✅ Created legacy Enrollment record.`);
      } else {
        legacyEnrollment.isActive = true;
        await legacyEnrollment.save();
        console.log(`✅ Legacy Enrollment record updated to active.`);
      }
    } catch (e) {
      console.log('Legacy enrollment check skipped/done:', e.message);
    }

    // 5. Update User's enrolledCourses array
    const userEnrolled = (user.enrolledCourses || []).map(id => id.toString());
    if (!userEnrolled.includes(course._id.toString())) {
      user.enrolledCourses = user.enrolledCourses || [];
      user.enrolledCourses.push(course._id);
      await user.save();
      console.log(`✅ Added course ID to user.enrolledCourses array.`);
    }

    // 6. Update Course's enrolledStudents array
    const courseEnrolled = (course.enrolledStudents || []).map(id => id.toString());
    if (!courseEnrolled.includes(user._id.toString())) {
      course.enrolledStudents = course.enrolledStudents || [];
      course.enrolledStudents.push(user._id);
      course.currentEnrollments = course.enrolledStudents.length;
      await course.save();
      console.log(`✅ Added user ID to course.enrolledStudents array (Total enrolled: ${course.currentEnrollments}).`);
    }

    // 7. Verify password comparison
    const isPasswordValid = await bcrypt.compare(plainPassword, user.password);
    console.log(`\n🔑 Verification Check:`);
    console.log(`   User Email: ${user.email}`);
    console.log(`   Password Valid: ${isPasswordValid}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Active & Verified: ${user.isActive && user.is_verify}`);
    console.log(`   Enrolled in Course: "${course.title}"`);

    console.log('\n🎉 Setup & Enrollment completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

setupAndEnrollStudent();
