import certificateService from "../service/certificateService.js";
import courseProgressModel from "../models/Course.js";
import quizSubmissionModel from "../models/QuizSubmission.js";
import courseBundleModel from "../models/CourseBundle.js";
import User from "../models/user.js";
import CertificateTemplate from "../models/CertificateTemplate.js";
import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import CourseEnrollment from "../models/CourseEnrollment.js";
import { hasAdminRole } from "../middlewares/isAdmin.js";
import { buildDivyamCertificateHtml } from "../utils/divyamCertificateTemplate.js";
import { renderHtmlToPdf } from "../utils/pdfRenderer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, "..");

function resolveImageDataUri(rawImage) {
  if (!rawImage || typeof rawImage !== "string") return "";
  const trimmed = rawImage.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  const normalized = trimmed.replace(/\\/g, "/").replace(/^\/+/, "");
  const candidates = [
    path.resolve(BACKEND_ROOT, normalized),
    path.resolve(process.cwd(), normalized),
  ];

  for (const absPath of candidates) {
    if (fs.existsSync(absPath)) {
      const ext = path.extname(absPath).slice(1).toLowerCase();
      const mime =
        ext === "svg"
          ? "image/svg+xml"
          : ext === "jpg" || ext === "jpeg"
          ? "image/jpeg"
          : ext === "webp"
          ? "image/webp"
          : "image/png";
      const b64 = fs.readFileSync(absPath).toString("base64");
      return `data:${mime};base64,${b64}`;
    }
  }
  return "";
}

export const createCertificate = async (req, res) => {
  try {
    console.log("createCertificate called. req.body:", JSON.stringify(req.body, null, 2));
    console.log("createCertificate user:", req.user ? { _id: req.user._id, role: req.user.role } : null);

    let user_id;
    const isStudent = !hasAdminRole(req.user);
    if (isStudent) {
      user_id = req.user?._id;
    } else {
      user_id = req.body.user_id || req.user?._id;
    }

    const course_id = req.body.course_id || req.body.courseId;
    const quiz_id = req.body.quiz_id || req.body.quizId;
    const bundle_id = req.body.bundle_id || req.body.bundleId;
    const type = req.body.type;
    const status = req.body.status;
    const serial_number = req.body.serial_number;
    const instructor_id = req.body.instructor_id;
    const instructor_name = req.body.instructor_name;
    const certification_template = req.body.certification_template;
    const remarks = req.body.remarks;
    const grade = req.body.grade;
    const score = req.body.score;
    const max_score = req.body.max_score;
    const completion_date = req.body.completion_date;
    const total_duration = req.body.total_duration;
    const user_time_spent = req.body.user_time_spent;
    const final_grade = req.body.final_grade;

    console.log(`createCertificate mapped parameters: course_id=${course_id}, quiz_id=${quiz_id}, type=${type}, isStudent=${isStudent}`);

    const certificate_url = req.files?.certificate_url?.[0]?.path.replace(
      /\\/g,
      "/"
    );
    const instructor_signature =
      req.files?.instructor_signature?.[0]?.path.replace(/\\/g, "/");

    // ✅ Validate completion based on type
    if (type === "course") {
      if (isStudent) {
        // Force override user_id for security
        user_id = req.user?._id;

        // Check if student completed the course
        const courseCompletionService = (await import("../service/CourseCompletionService.js")).default;
        const { isCompleted, overallProgress } = await courseCompletionService.checkCourseCompletion(user_id, course_id);
        console.log(`createCertificate student completion check: isCompleted=${isCompleted}, overallProgress=${overallProgress}%`);
        
        if (!isCompleted) {
          return res.status(400).json({
            success: false,
            message: "Course not completed by user",
          });
        }

        // Trigger secure auto-generation
        const { autoGenerateCertificate } = await import("../utils/certificateGeneratorHelper.js");
        const certificate = await autoGenerateCertificate(user_id, course_id, certification_template);
        if (!certificate) {
          console.warn("createCertificate helper returned null certificate");
          return res.status(400).json({
            success: false,
            message: "Failed to generate certificate or templates are disabled",
          });
        }

        return res.status(201).json({
          success: true,
          message: "Certificate created successfully",
          data: certificate,
        });
      }

      // Check if user is enrolled in the course
      var course = await courseProgressModel.findOne({
        _id: course_id,
        enrolledStudents: { $in: [user_id] },
      });
      if (!course) {
        return res.status(400).json({
          success: false,
          message: "User is not enrolled in this course",
        });
      }
    }

    //console.log("Course found:", course);

    // Fetch instructor data
    const instructor = await User.findById(course.instructorId)
      .select("fullName")
      .lean();
    if (!instructor) {
      throw new Error("Instructor not found");
    }

    //console.log("Instructor found:", instructor.fullName);

    if (type === "quiz") {
      let quizSubmission = null;

      if (req.body.quiz_submission_id) {
        quizSubmission = await quizSubmissionModel.findById(
          req.body.quiz_submission_id
        );
      } else if (quiz_id && user_id) {
        quizSubmission = await quizSubmissionModel.findOne({
          user: user_id,
          quiz: quiz_id,
        });
      }

      if (!quizSubmission || !quizSubmission.passed) {
        return res
          .status(400)
          .json({ success: false, message: "Quiz not passed by user" });
      }

      // Security check: if student, they can only request for their own quiz submission
      if (isStudent && quizSubmission.user.toString() !== user_id.toString()) {
        return res.status(403).json({ success: false, message: "Unauthorized quiz submission" });
      }

      // Use values from quiz submission
      req.body.quiz_submission_id = quizSubmission._id;
      req.body.score = quizSubmission.score;
      req.body.max_score = quizSubmission.totalMarks;
      req.body.quiz_id = quizSubmission.quiz;
    }

    if (type === "bundle") {
      const bundle = await courseBundleModel
        .findById(bundle_id)
        .populate("courses");
      if (!bundle) {
        return res
          .status(404)
          .json({ success: false, message: "Bundle not found" });
      }

      const completedCourses = await courseProgressModel.find({
        user_id,
        course_id: { $in: bundle.courses },
        completed: true,
      });

      if (completedCourses.length !== bundle.courses.length) {
        return res.status(400).json({
          success: false,
          message: "User has not completed all courses in the bundle",
        });
      }
    }

    var certificate = null;

    //check if certificate already exists for this user and course/quiz/bundle
    const existingCertificate =
      await certificateService.getCertificateByUserAndType(
        user_id,
        course_id,
        type,
        certification_template
      );

    if (!existingCertificate) {
      // ✅ Create certificate
      certificate = await certificateService.createCertificate({
        user_id,
        course_id: course_id || null,
        quiz_id: req.body.quiz_id || quiz_id || null,
        quiz_submission_id: req.body.quiz_submission_id || null,
        bundle_id: bundle_id || null,
        certification_template: certification_template || null,
        type,
        status,
        certificate_url,
        serial_number,
        instructor_id: course.instructorId || null,
        instructor_name: instructor.fullName || null,
        instructor_signature,
        remarks,
        grade,
        score: req.body.score || score,
        max_score: req.body.max_score || max_score,
        completion_date,
        total_duration,
        user_time_spent,
        final_grade,
      });

      // //console.log("Certificate created:", certificate);

      //console.log("Certificate created:", type, course);
      if (type == "course" && course_id) {
        //console.log("Updating CourseEnrollment for course:", course_id);
        await CourseEnrollment.findOneAndUpdate(
          { userId: user_id, courseId: course_id },
          { certificateIssued: true, certificateIssuedAt: new Date() }
        );
      } else if (type === "bundle" && bundle_id) {
        await CourseEnrollment.findOneAndUpdate(
          { userId: user_id, courseBundleId: bundle_id },
          { certificateIssued: true, certificateIssuedAt: new Date() }
        );
      }
    }

    certificate = existingCertificate || certificate;

    //generate certificate pdf base on template
    if (certificate.certification_template) {
      await generatePdfForCertificate(certificate);
    } else {
      //console.log("No template found for certificate, skipping PDF generation");
    }

    res.status(201).json({
      success: true,
      message: "Certificate created successfully",
      data: certificate,
    });
  } catch (error) {
    console.error("Error creating certificate:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllCertificates = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      sortBy = "createdAt",
      sortOrder = "desc",
      type,
      user_id,
    } = req.query;

    const filters = {};
    if (type) filters.type = type;
    if (user_id) filters.user_id = user_id;

    const options = { page, limit, search, sortBy, sortOrder, filters };
    const data = await certificateService.getAllCertificates(options);

    res.status(200).json({
      success: true,
      message: "Certificates fetched successfully",
      data,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCertificateById = async (req, res) => {
  try {
    // const cacheKey = `certificate:${req.params.id}`;

    // if (cached) {
    //   return res.status(200).json({
    //     success: true,
    //     message: 'Certificate fetched from cache',
    //     data: JSON.parse(cached),
    //     fromCache: true
    //   });
    // }

    const certificate = await certificateService.getCertificateById(
      req.params.id
    );
    if (!certificate) {
      return res
        .status(404)
        .json({ success: false, message: "Certificate not found" });
    }

    res.status(200).json({
      success: true,
      message: "Certificate fetched successfully",
      data: certificate,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCertificate = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (req.files?.certificateFile?.[0]) {
      updateData.certificate_url = req.files.certificateFile[0].path.replace(
        /\\/g,
        "/"
      );
    }

    if (req.files?.signatureFile?.[0]) {
      updateData.instructor_signature = req.files.signatureFile[0].path.replace(
        /\\/g,
        "/"
      );
    }

    const updated = await certificateService.updateCertificate(
      req.params.id,
      updateData
    );

    res.status(200).json({
      success: true,
      message: "Certificate updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCertificate = async (req, res) => {
  try {
    const certificate = await certificateService.getCertificateById(
      req.params.id
    );

    if (!certificate) {
      return res
        .status(404)
        .json({ success: false, message: "Certificate not found" });
    }

    await certificateService.deleteCertificate(req.params.id);

    res.status(200).json({
      success: true,
      message: "Certificate deleted successfully",
      data: certificate,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper to render template HTML with dynamic data
function renderTemplate(template, elements, data) {
  // If template has a custom uploaded background image, render the legacy draggable layer
  if (template?.image) {
    const FRONTEND_WIDTH = 800;
    const FRONTEND_HEIGHT = 600;
    const FONT_SCALE_FACTOR = 1.323;

    const formattedDate = data.date
      ? new Date(data.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    let elementsHtml = "";
    if (elements) {
      Object.entries(elements).forEach(([key, el]) => {
        if (!el || !el.enable) return;

        // Prefer template element content when it contains a label or placeholder,
        // otherwise fall back to runtime certificate data.
        let value = el.content && el.content.trim()
          ? el.content
          : (data[key] !== undefined ? String(data[key]) : "");

        if (key === 'user_certificate_additional' && el.content === '[user_certificate_additional]') {
          value = data[key] || "";
        }

        if (typeof value === 'string') {
          value = value
            .replace(/\[student_name\]/g, data.student_name || "")
            .replace(/\[instructor_name\]/g, data.instructor_name || "")
            .replace(/\[platform_name\]/g, data.platform_name || "Divyam Fincap Services")
            .replace(/\[course_name\]/g, data.course_name || "")
            .replace(/\[serial_number\]/g, data.serial_number || "")
            .replace(/\[date\]/g, formattedDate);
        }

        const leftPct = ((el.position?.x ?? el.position_x ?? 0) / FRONTEND_WIDTH) * 100;
        const topPct = ((el.position?.y ?? el.position_y ?? 0) / FRONTEND_HEIGHT) * 100;
        const rawFontSize = parseInt(el.font_size) || 16;
        const scaledFontSize = rawFontSize * FONT_SCALE_FACTOR;

        const style = `
          position: absolute;
          left: ${leftPct}%;
          top: ${topPct}%;
          color: ${el.font_color || "#003375"};
          font-size: ${scaledFontSize}px;
          font-weight: ${el.font_weight_bold ? "bold" : "normal"};
          text-align: ${el.text_center ? "center" : "left"};
          transform: ${el.text_center ? "translateX(-50%)" : "none"};
          font-family: ${el.styles && el.styles.includes('font-family') ? el.styles.split('font-family:')[1].split(';')[0] : "'Playfair Display', Georgia, serif"};
          max-width: ${el.text_center ? "88%" : "48%"};
          line-height: 1.35;
          z-index: 10;
          ${el.styles || ""}
        `;

        if (el.image || key === 'platform_signature' || key === 'stamp' || key === 'qr_code') {
          let imageSrc = "";
          let width = el.image_size || 128;

          if (data[key] && (key === 'platform_signature' || key === 'stamp')) {
            if (typeof data[key] === 'string' && (data[key].includes('/') || data[key].startsWith('data:'))) {
              imageSrc = resolveImageDataUri(data[key]);
            }
          } else if (el.image) {
            imageSrc = resolveImageDataUri(el.image);
          }

          if (imageSrc) {
            elementsHtml += `<img src="${imageSrc}" style="${style} width:${width}px; height:auto;" onerror="this.style.display='none'" />`;
          }
        } else {
          elementsHtml += `<div style="${style}">${value}</div>`;
        }
      });
    }

    const bgSrc = resolveImageDataUri(template.image);
    const backgroundImgTag = bgSrc
      ? `<img src="${bgSrc}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: fill; z-index: 0;" alt="Certificate Background" />`
      : "";

    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Certificate</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,400&display=swap');
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { width: 100%; height: 100%; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .certificate-container { position: relative; width: 297mm; height: 210mm; overflow: hidden; }
      @media print {
        @page { size: A4 landscape; margin: 0; }
        body { margin: 0; }
        .certificate-container { width: 297mm; height: 210mm; page-break-after: always; -webkit-print-color-adjust: exact; }
      }
    </style>
  </head>
  <body>
    <div class="certificate-container">
      ${backgroundImgTag}
      ${elementsHtml}
    </div>
  </body>
</html>`;
  }

  // Official Clean, Minimal Divyam Certificate Layout
  const studentName = data.student_name || 'Distinguished Student';
  const courseName = data.course_name || 'Corporate Loan Mastery & Credit Analysis';
  const instructorName = (elements?.instructor_name?.content && elements.instructor_name.content.trim() && elements.instructor_name.content !== '[instructor_name]')
    ? elements.instructor_name.content
    : (data.instructor_name || 'CA Arpit Suresh Kabra');
  const platformName = (elements?.platform_name?.content && elements.platform_name.content.trim() && elements.platform_name.content !== '[platform_name]')
    ? elements.platform_name.content
    : (data.platform_name || 'Divyam Fincap Services');
  const certTitle = (elements?.title?.content && elements.title.content.trim())
    ? elements.title.content
    : 'Certificate of Completion';
  const studentNameColor = elements?.student_name?.font_color || '#003375';
  const titleColor = elements?.title?.font_color || '#003375';
  const verificationUrl = elements?.hint?.content
    ? elements.hint.content.replace(/^Verify at\s*/i, '').trim()
    : 'learning.divyamfin.com';

  let signatureImageSrc = '';
  const sigRaw = elements?.platform_signature?.image || data.platform_signature;
  if (sigRaw && typeof sigRaw === 'string') {
    if (sigRaw.startsWith('http://') || sigRaw.startsWith('https://') || sigRaw.startsWith('data:')) {
      signatureImageSrc = sigRaw;
    } else {
      const sigClean = sigRaw.replace(/\\/g, '/').replace(/^\/+/, '');
      const absPath = path.resolve(process.cwd(), sigClean);
      if (fs.existsSync(absPath)) {
        const ext = path.extname(absPath).slice(1) || 'png';
        const b64 = fs.readFileSync(absPath).toString('base64');
        signatureImageSrc = `data:image/${ext};base64,${b64}`;
      }
    }
  }

  let stampImageSrc = '';
  const stampRaw = elements?.stamp?.image || data.stamp;
  if (stampRaw && typeof stampRaw === 'string') {
    if (stampRaw.startsWith('http://') || stampRaw.startsWith('https://') || stampRaw.startsWith('data:')) {
      stampImageSrc = stampRaw;
    } else {
      const stampClean = stampRaw.replace(/\\/g, '/').replace(/^\/+/, '');
      const absPath = path.resolve(process.cwd(), stampClean);
      if (fs.existsSync(absPath)) {
        const ext = path.extname(absPath).slice(1) || 'png';
        const b64 = fs.readFileSync(absPath).toString('base64');
        stampImageSrc = `data:image/${ext};base64,${b64}`;
      }
    }
  }

  return buildDivyamCertificateHtml({
    studentName,
    studentNameColor,
    courseName,
    completionDate: data.date || new Date(),
    serialNumber: data.serial_number || 'CERT-DIVYAM',
    instructorName,
    instructorTitle: 'Founder & Lead Instructor',
    platformName,
    verificationUrl,
    certTitle,
    titleColor,
    signatureImage: signatureImageSrc,
    stampImage: stampImageSrc,
  });
}

// Concurrency-gated HTML to PDF buffer using shared Puppeteer renderer
async function htmlToPdfBuffer(html) {
  return await renderHtmlToPdf(html, {
    waitUntil: "networkidle0",
    waitForImages: true,
    pdfOptions: {
      format: "A4",
      landscape: true,
      printBackground: true,
      margin: { top: 0, bottom: 0, left: 0, right: 0 },
    },
  });
}

// Helper to generate PDF and update certificate record
export async function generatePdfForCertificate(certificate) {
  let template = null;
  if (certificate.certification_template) {
    template = await CertificateTemplate.findById(certificate.certification_template);
  }
  if (!template) {
    template = await CertificateTemplate.findOne({ type: 'course', status: 'publish' }).sort({ createdAt: -1 });
  }

  // Ensure student details
  let studentName = "Student";
  const userId = certificate.user_id?._id || certificate.user_id;
  if (userId) {
    const student = await User.findById(userId).select("fullName").lean();
    studentName = student?.fullName || "Student";
  }

  // Ensure course details
  let courseName = "Corporate Loan Mastery & Credit Analysis";
  const courseId = certificate.course_id?._id || certificate.course_id;
  if (courseId) {
    const course = await courseProgressModel.findById(courseId).select("title").lean();
    if (course?.title) courseName = course.title;
  }

  // Render HTML
  const html = renderTemplate(template || {}, template?.elements || {}, {
    ...(typeof certificate.toObject === 'function' ? certificate.toObject() : certificate),
    student_name: studentName,
    course_name: courseName,
    instructor_name: certificate.instructor_name || "CA Arpit Suresh Kabra",
    date: certificate.completion_date || new Date(),
    serial_number: certificate.serial_number || `CERT-${Date.now()}`,
    platform_name: "Divyam Fincap Services",
    user_certificate_additional: certificate.user_certificate_additional || "",
    platform_signature: template?.elements?.platform_signature?.image || "",
    stamp: template?.elements?.stamp?.image || "",
    qr_code: certificate.qr_code || "",
  });

  const pdfBuffer = await htmlToPdfBuffer(html);
  const pdfFileName = `certificate_${certificate._id}.pdf`;
  const pdfFilePath = path.join('uploads', pdfFileName);
  const uploadsDir = path.join(BACKEND_ROOT, 'uploads');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  fs.writeFileSync(path.join(uploadsDir, pdfFileName), pdfBuffer);

  // Update certificate with PDF URL
  certificate.certificate_url = pdfFilePath.replace(/\\/g, "/");
  await certificate.save();

  return certificate.certificate_url;
}
// Download certificate as PDF
export const downloadCertificatePdf = async (req, res, next) => {
  try {
    const certificate = await certificateService.getCertificateById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: "Certificate not found" });
    }

    // Regenerate fresh PDF so downloads always match the latest template and preview
    const newUrl = await generatePdfForCertificate(certificate);
    const filePath = path.resolve(BACKEND_ROOT, newUrl.replace(/^\/+/, ""));
    const fileName = `certificate_${certificate.serial_number || certificate._id}.pdf`;

    res.download(filePath, fileName, (err) => {
      if (err) {
        if (!res.headersSent) next(err);
        else console.error("Error sending download:", err);
      }
    });
  } catch (error) {
    next(error);
  }
};

// View certificate as PDF in browser
export const viewCertificatePdf = async (req, res) => {
  try {
    const certificate = await certificateService.getCertificateById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: "Certificate not found" });
    }

    let template = null;
    if (certificate.certification_template || certificate.templateId) {
      template = await CertificateTemplate.findById(certificate.certification_template || certificate.templateId);
    }
    if (!template) {
      template = await CertificateTemplate.findOne({ type: 'course', status: 'publish' }).sort({ createdAt: -1 });
    }

    let studentName = certificate.user_id?.fullName || certificate.student_name || "Student";
    let courseName = "Corporate Loan Mastery & Credit Analysis";
    const courseId = certificate.course_id?._id || certificate.course_id;
    if (courseId) {
      const course = await courseProgressModel.findById(courseId).select("title").lean();
      if (course?.title) courseName = course.title;
    }

    const html = renderTemplate(template || {}, template?.elements || {}, {
      ...(typeof certificate.toObject === 'function' ? certificate.toObject() : certificate),
      student_name: studentName,
      course_name: courseName,
      instructor_name: certificate.instructor_name || "CA Arpit Suresh Kabra",
      date: certificate.completion_date || new Date(),
      serial_number: certificate.serial_number || `CERT-${Date.now()}`,
      platform_name: "Divyam Fincap Services",
      user_certificate_additional: certificate.user_certificate_additional || "",
      platform_signature: template?.elements?.platform_signature?.image || "",
      stamp: template?.elements?.stamp?.image || "",
      qr_code: certificate.qr_code || "",
    });

    const pdfBuffer = await htmlToPdfBuffer(html);
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "inline; filename=certificate.pdf",
    });
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
