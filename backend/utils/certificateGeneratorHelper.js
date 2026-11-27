import mongoose from 'mongoose';
import Certificate from '../models/Certificate.js';
import Course from '../models/Course.js';
import User from '../models/user.js';
import CertificateTemplate from '../models/CertificateTemplate.js';
import CourseEnrollment from '../models/CourseEnrollment.js';
import { generatePdfForCertificate } from '../controllers/certificateController.js';

export const autoGenerateCertificate = async (userId, courseId, customTemplateId = null) => {
  try {
    console.log(`[autoGenerateCertificate] Starting helper for userId: ${userId}, courseId: ${courseId}, customTemplateId: ${customTemplateId}`);

    // 1. Check if certificate already exists
    const existingCertificate = await Certificate.findOne({
      user_id: userId,
      course_id: courseId,
      type: 'course'
    });

    if (existingCertificate) {
      console.log(`[autoGenerateCertificate] Certificate already exists: ${existingCertificate._id}`);
      return existingCertificate;
    }

    // 2. Fetch Course details
    const course = await Course.findById(courseId).lean();
    if (!course) {
      console.error(`[autoGenerateCertificate] Course with ID ${courseId} not found`);
      throw new Error(`Course not found: ${courseId}`);
    }

    console.log(`[autoGenerateCertificate] Course found: "${course.title}". certificateTemplate field value: "${course.certificateTemplate}"`);

    // 3. Resolve template ID
    let templateId = null;
    if (customTemplateId && mongoose.Types.ObjectId.isValid(customTemplateId)) {
      templateId = customTemplateId;
      console.log(`[autoGenerateCertificate] Prioritizing customTemplateId from request: ${templateId}`);
    } else if (course.certificateTemplate && mongoose.Types.ObjectId.isValid(course.certificateTemplate)) {
      templateId = course.certificateTemplate;
      console.log(`[autoGenerateCertificate] Using course-defined template ID: ${templateId}`);
    } else {
      // If template is explicitly set to "false" or disabled and no custom template is provided, do not generate
      if (course.certificateTemplate === 'false') {
        console.log(`[autoGenerateCertificate] Certificate generation is disabled ('false') for course: ${course.title} and no custom template was requested.`);
        return null;
      }

      // Fallback to the latest published course template
      let defaultTemplate = await CertificateTemplate.findOne({
        type: 'course',
        status: 'publish'
      }).sort({ createdAt: -1 });

      if (!defaultTemplate) {
        // Auto-seed or create the official Divyam template so certificates are NEVER skipped
        const adminUser = await User.findOne({ role: 'admin' });
        defaultTemplate = await CertificateTemplate.create({
          locale: 'EN',
          title: 'Divyam Minimalist Executive Certificate',
          type: 'course',
          status: 'publish',
          created_by: adminUser?._id || userId,
          image: '',
          elements: {
            title: { content: 'Certificate of Completion', font_size: 32, font_color: '#003375', font_weight_bold: true, text_center: true, enable: true },
            subtitle: { content: 'Awarded for Excellence', font_size: 18, font_color: '#C59B27', text_center: true, enable: true },
            body: { content: 'This is proudly presented to', font_size: 14, font_color: '#64748B', text_center: true, enable: true },
            student_name: { content: '[student_name]', font_size: 26, font_color: '#003375', font_weight_bold: true, text_center: true, enable: true },
            completion_text: {
              content: 'for successfully completing the course.',
              font_size: 16,
              font_color: '#475569',
              text_center: true,
              enable: true,
            },
            instructor_name: { content: 'CA Arpit Suresh Kabra', font_size: 14, font_color: '#003375', enable: true },
            platform_name: { content: 'Divyam Fincap Services', font_size: 14, font_color: '#003375', enable: true },
            date: { content: '[date]', display_date: 'textual', font_size: 12, font_color: '#64748B', enable: true },
            hint: { content: 'Verify at learning.divyamfin.com', font_size: 11, font_color: '#64748B', enable: true },
            platform_signature: {
              content: '[platform_signature]',
              image_size: '128',
              enable: false,
            },
            stamp: {
              content: '[stamp]',
              image_size: '128',
              enable: false,
            },
            user_certificate_additional: {
              content: '[user_certificate_additional]',
              enable: false,
            },
          }
        });
        console.log(`[autoGenerateCertificate] Auto-created default Divyam template: ${defaultTemplate._id}`);
      }
      
      templateId = defaultTemplate?._id || null;
      console.log(`[autoGenerateCertificate] Resolved template: ${templateId} (${defaultTemplate?.title || 'None'})`);
    }

    if (!templateId) {
      console.warn(`[autoGenerateCertificate] No certificate template found for course: ${course.title}. Skipping automatic generation.`);
      return null;
    }

    // 4. Fetch student and instructor details
    const student = await User.findById(userId).select('fullName').lean();
    if (!student) {
      throw new Error(`Student not found: ${userId}`);
    }

    const instructor = await User.findById(course.instructorId).select('fullName').lean();
    const instructorName = instructor?.fullName || "CA Arpit Suresh Kabra";

    // 5. Generate a unique serial number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const serialNumber = `CERT-${dateStr}-${Date.now().toString(16).toUpperCase()}-${randomSuffix}`;

    // 6. Create the Certificate record in database
    const certificate = await Certificate.create({
      user_id: userId,
      course_id: courseId,
      type: 'course',
      status: 'issued',
      issued_at: new Date(),
      certification_template: templateId,
      serial_number: serialNumber,
      instructor_id: course.instructorId || null,
      instructor_name: instructorName,
      completion_date: new Date(),
      remarks: 'Automatically generated on course completion',
      grade: 'A',
    });

    // 7. Generate PDF and save file path
    try {
      await generatePdfForCertificate(certificate);
    } catch (pdfErr) {
      console.error(`Error rendering PDF for certificate ${certificate._id}:`, pdfErr.message);
    }

    // 8. Update CourseEnrollment record (covers both direct course & coursePlan enrollments)
    const CoursePlan = (await import('../models/CoursePlan.js')).default;
    const planIds = await CoursePlan.find({ courseId }).distinct('_id');
    const enrollmentFilter = planIds.length
      ? { userId, $or: [{ courseId }, { coursePlanId: { $in: planIds } }] }
      : { userId, courseId };

    await CourseEnrollment.updateMany(
      enrollmentFilter,
      {
        $set: {
          certificateIssued: true,
          certificateIssuedAt: new Date(),
          iscompleted: true,
          completedAt: new Date(),
        },
      }
    );

    console.log(`Successfully auto-generated certificate for student: ${student.fullName} in course: ${course.title}`);
    return certificate;
  } catch (error) {
    console.error('autoGenerateCertificate helper error:', error.message);
    throw error;
  }
};
