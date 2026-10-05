import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/user.js';
import Course from '../models/Course.js';
import CourseEnrollment from '../models/CourseEnrollment.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const createStudentUsers = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error('❌ No MONGO_URI found in .env');
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const defaultPassword = 'Student@123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(defaultPassword, salt);

    // Find first available course to optionally enroll test student
    const course = await Course.findOne({ isPublished: true });
    if (course) {
      console.log(`📚 Found published course for enrollment: "${course.title}" (${course._id})`);
    }

    const studentsToCreate = [
      {
        fullName: 'Student User',
        email: 'student@divyamfincap.com',
        phone: '9876543210',
        enrollInCourse: true,
      },
      {
        fullName: 'Divyam Student',
        email: 'student@divyamfincap.com',
        phone: '9876543211',
        enrollInCourse: true,
      },
      {
        fullName: 'Test Student',
        email: 'test@gmail.com',
        phone: '9876543212',
        enrollInCourse: false,
      }
    ];

    console.log('--------------------------------------------------');
    for (const studentData of studentsToCreate) {
      const email = studentData.email.toLowerCase().trim();
      let user = await User.findOne({ email });

      if (user) {
        user.fullName = studentData.fullName;
        user.password = hashedPassword;
        user.role = 'student';
        user.is_verify = true;
        user.emailVerified = true;
        user.mobileVerified = true;
        user.isActive = true;
        user.status = 'active';
        user.skipDeviceApproval = true;
        user.isBanned = false;
        user.phone = studentData.phone;
        await user.save();
        console.log(`🔄 Updated student user: ${email}`);
      } else {
        user = new User({
          fullName: studentData.fullName,
          email,
          password: hashedPassword,
          role: 'student',
          is_verify: true,
          emailVerified: true,
          mobileVerified: true,
          isActive: true,
          status: 'active',
          skipDeviceApproval: true,
          isBanned: false,
          phone: studentData.phone
        });
        await user.save();
        console.log(`✨ Created new student user: ${email}`);
      }

      // Handle Course Enrollment if course exists and student is configured for it
      if (studentData.enrollInCourse && course) {
        const existingEnrollment = await CourseEnrollment.findOne({
          userId: user._id,
          courseId: course._id,
          type: 'course'
        });

        if (!existingEnrollment) {
          await CourseEnrollment.create({
            userId: user._id,
            type: 'course',
            courseId: course._id,
            accessType: 'lifetime',
            status: 'active',
            enrollmentSource: 'admin',
            enrolledAt: new Date()
          });

          // Add to user enrolledCourses if not already there
          if (!user.enrolledCourses?.includes(course._id)) {
            user.enrolledCourses = user.enrolledCourses || [];
            user.enrolledCourses.push(course._id);
            await user.save();
          }

          // Add user to course enrolledStudents if not already there
          if (!course.enrolledStudents?.includes(user._id)) {
            course.enrolledStudents = course.enrolledStudents || [];
            course.enrolledStudents.push(user._id);
            course.currentEnrollments = (course.currentEnrollments || 0) + 1;
            await course.save();
          }

          console.log(`   └─ Enrolled in course: "${course.title}"`);
        } else {
          console.log(`   └─ Already enrolled in course: "${course.title}"`);
        }
      }
    }

    console.log('\n==================================================');
    console.log('🎉 STUDENT USER CREDENTIALS FOR WEB LOGIN');
    console.log('==================================================');
    console.log('1. Primary Student Account (Course Enrolled):');
    console.log('   Email   : student@divyamfincap.com');
    console.log(`   Password: ${defaultPassword}`);
    console.log('--------------------------------------------------');
    console.log('2. Secondary Student Account (Course Enrolled):');
    console.log('   Email   : student@divyamfincap.com');
    console.log(`   Password: ${defaultPassword}`);
    console.log('--------------------------------------------------');
    console.log('3. Test Student Account (Fresh / Unenrolled):');
    console.log('   Email   : test@gmail.com');
    console.log(`   Password: ${defaultPassword}`);
    console.log('==================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating student users:', error);
    process.exit(1);
  }
};

createStudentUsers();
