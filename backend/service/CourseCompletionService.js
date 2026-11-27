import cron from 'node-cron';
import Enrollment from '../models/CourseEnrollment.js';
import Course from '../models/Course.js';
import { computeEnrollmentProgressMetrics } from '../utils/courseProgressMetrics.js';

class CourseCompletionService {

  // Mark expired enrollments
  async updateExpiredEnrollments() {
    const now = new Date();
    await Enrollment.updateMany(
      {
        accessExpiry: { $lte: now, $ne: null },
        status: { $ne: 'expired' }
      },
      { $set: { status: 'expired' } }
    ).then(result => {
      console.log(`Marked ${result.modifiedCount} enrollments as expired`);
    });
  }

  // Simple check: if user completed all video-lessons, quizzes, and assignments
  async checkCourseCompletion(userId, courseId) {
    try {
      console.log(`Checking completion for user ${userId} in course ${courseId}`);

      const course = await Course.findById(courseId).populate({
        path: 'modules',
        populate: { path: 'lessons' }
      });

      if (!course || !course.modules) {
        console.log(`No course or modules found for ${courseId}`);
        return { isCompleted: true, overallProgress: 100 }; // If no content, consider completed
      }

      const modules = (course.modules || []).filter((m) => m && m.isPublished !== false);
      const { isCompleted, overallProgress } = await computeEnrollmentProgressMetrics(
        userId,
        courseId,
        modules
      );

      return { isCompleted, overallProgress };
    } catch (error) {
      console.error('Error checking course completion:', error);
      return { isCompleted: false, overallProgress: 0 };
    }
  }

  // Process all active enrollments and update completion status
  async processAllEnrollments({ skipExpired = false } = {}) {
    try {
      const enrollments = await Enrollment.find()
        .populate('userId', 'name')
        .populate('courseId', 'title');

      console.log(`Found ${enrollments.length} active enrollments to process`);

      let processed = 0;
      let completed = 0;

      for (const enrollment of enrollments) {
        if (skipExpired && enrollment.status == 'expired') {
          // console.log(`Skipping expired enrollment ${enrollment._id}`);
          continue;
        }

        // Skip if userId or courseId is missing (deleted user/course)
        if (!enrollment.userId || !enrollment.courseId) {
          continue;
        }

        console.log(`Processing enrollment ${enrollment._id} for user ${enrollment.userId.name} in course ${enrollment.courseId.title}`);
        try {
          // If skipExpired is true, we respect the canComplete check (which returns false for expired)
          // If skipExpired is false, we ignore canComplete check and process anyway
          if (skipExpired && typeof enrollment.canComplete === 'function' && !enrollment.canComplete()) {
            console.log(`Enrollment ${enrollment._id} is expired, skipping completion check.`);
            continue;
          }

          const { isCompleted, overallProgress } = await this.checkCourseCompletion(
            enrollment.userId._id,
            enrollment.courseId._id
          );
          console.log(`Enrollment ${enrollment._id} completion status: ${isCompleted}, progress: ${overallProgress}%`);

          const updateData = {
            progressPercentage: overallProgress,
            iscompleted: isCompleted
          };

          if (isCompleted && !enrollment.iscompleted) {
            updateData.completedAt = new Date();
            completed++;
            // Auto-generate certificate
            try {
              const { autoGenerateCertificate } = await import('../utils/certificateGeneratorHelper.js');
              await autoGenerateCertificate(enrollment.userId._id, enrollment.courseId._id);
            } catch (certError) {
              console.error(`Failed to auto-generate certificate for enrollment ${enrollment._id}:`, certError.message);
            }
          }

          if (isCompleted) {
            if (enrollment.iscompleted) completed++;
          }

          await Enrollment.findByIdAndUpdate(enrollment._id, updateData);

          processed++;
        } catch (error) {
          console.error(`Error processing enrollment ${enrollment._id}:`, error?.message);
        }
      }

      const result = { processed, completed };
      console.log(`Processing complete: ${processed} processed, ${completed}  marked as completed , timestamp: ${new Date().toISOString()}`);
      return result;
    } catch (error) {
      console.error('Error processing enrollments:', error);
      return { processed: 0, completed: 0 };
    }
  }

  // Start cron job - runs every hour
  startCronJob() {
    cron.schedule('0 * * * *', async () => {
      //console.log('🔄 Running automated course completion check...');
      await this.processAllEnrollments();
    });

    //console.log('⏰ Course completion cron job started - runs every hour');
  }
}

export default new CourseCompletionService();
