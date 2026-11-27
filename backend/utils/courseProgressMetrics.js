import mongoose from 'mongoose';
import Course from '../models/Course.js';
import LessonProgress from '../models/LessonProgress.js';
import QuizSubmission from '../models/QuizSubmission.js';
import AssignmentSubmission from '../models/assignmentSubmission.js';

const VIDEO_TYPES = new Set(['video', 'video-lesson']);
const TRACKABLE_TYPES = new Set(['video', 'video-lesson', 'quiz', 'assignment']);

export function isVideoLessonType(type) {
  return VIDEO_TYPES.has(type);
}

export function isTrackableLessonType(type) {
  return TRACKABLE_TYPES.has(type);
}

export async function loadCourseWithPublishedLessons(courseId) {
  const course = await Course.findById(courseId).populate({
    path: 'modules',
    populate: { path: 'lessons' },
  });
  if (!course?.modules) return { course, modules: [] };

  const modules = course.modules
    .filter((m) => m && m.isPublished !== false)
    .map((m) => ({
      ...m.toObject?.() ?? m,
      lessons: (m.lessons || []).filter((l) => l && !l.isDeleted),
    }));

  return { course, modules };
}

/**
 * Course summary aligned with CourseCompletionService item counts,
 * plus per-lesson map and module completion.
 */
export async function buildCourseProgressSummary(userId, courseId) {
  const { modules } = await loadCourseWithPublishedLessons(courseId);

  const allLessons = [];
  modules.forEach((m) => {
    (m.lessons || []).forEach((l) => {
      allLessons.push({ lesson: l, moduleId: m._id });
    });
  });

  const lessonIds = allLessons.map(({ lesson }) => lesson._id);

  const progressRows = lessonIds.length
    ? await LessonProgress.find({
        userId: new mongoose.Types.ObjectId(userId),
        courseId: new mongoose.Types.ObjectId(courseId),
        lessonId: { $in: lessonIds },
      }).lean()
    : [];

  const progressByLesson = {};
  progressRows.forEach((row) => {
    progressByLesson[String(row.lessonId)] = row;
  });

  const lessonMap = {};
  let completedLessons = 0;

  allLessons.forEach(({ lesson }) => {
    const lid = String(lesson._id);
    const row = progressByLesson[lid];
    const progressPercentage = row?.progressPercentage ?? 0;
    const completed = Boolean(row?.completed);
    if (completed) completedLessons += 1;

    lessonMap[lid] = {
      progressPercentage,
      completed,
      lastPosition: row?.lastPosition ?? 0,
      watchTime: row?.watchTime ?? 0,
    };
  });

  const totalLessons = allLessons.length;
  const totalModules = modules.length;

  let completedModules = 0;
  modules.forEach((m) => {
    const lessons = m.lessons || [];
    if (lessons.length === 0) return;
    const allDone = lessons.every((l) => lessonMap[String(l._id)]?.completed);
    if (allDone) completedModules += 1;
  });

  const { isCompleted, overallProgress } = await computeEnrollmentProgressMetrics(
    userId,
    courseId,
    modules
  );

  return {
    totalLessons,
    completedLessons,
    totalModules,
    completedModules,
    courseCompletionPercentage: overallProgress,
    isCourseCompleted: isCompleted,
    lessons: lessonMap,
  };
}

export async function computeEnrollmentProgressMetrics(userId, courseId, modulesFromCaller = null) {
  let modules = modulesFromCaller;
  if (!modules) {
    const loaded = await loadCourseWithPublishedLessons(courseId);
    modules = loaded.modules;
  }

  let totalVideoLessons = 0;
  let totalQuizzes = 0;
  let totalAssignments = 0;

  modules.forEach((module) => {
    (module.lessons || []).forEach((lesson) => {
      if (isVideoLessonType(lesson.type)) totalVideoLessons++;
      if (lesson.type === 'quiz') totalQuizzes++;
      if (lesson.type === 'assignment') totalAssignments++;
    });
  });

  const completedLessons = await LessonProgress.countDocuments({
    userId,
    courseId,
    completed: true,
  });

  const completedQuizzes = await QuizSubmission.countDocuments({
    user: userId,
    courseId,
    is_completed: true,
    passed: true,
  });

  const completedAssignments = await AssignmentSubmission.countDocuments({
    submittedBy: userId,
    courseId,
    is_complete: true,
    status: 'graded',
  });

  const totalItems = totalVideoLessons + totalQuizzes + totalAssignments;
  const completedItems = completedLessons + completedQuizzes + completedAssignments;

  let overallProgress = 0;
  if (totalItems > 0) {
    overallProgress = (completedItems / totalItems) * 100;
  } else {
    overallProgress = 100;
  }

  overallProgress = Math.min(100, Math.round(overallProgress * 100) / 100);

  const allCompleted =
    completedLessons >= totalVideoLessons &&
    completedQuizzes >= totalQuizzes &&
    completedAssignments >= totalAssignments;

  return { isCompleted: allCompleted, overallProgress, totalItems, completedItems };
}

export async function syncEnrollmentProgress(userId, courseId) {
  const CourseEnrollment = (await import('../models/CourseEnrollment.js')).default;
  const CoursePlan = (await import('../models/CoursePlan.js')).default;
  const { isCompleted, overallProgress } = await computeEnrollmentProgressMetrics(userId, courseId);

  const planIds = await CoursePlan.find({ courseId }).distinct('_id');
  const enrollmentFilter = planIds.length
    ? { userId, $or: [{ courseId }, { coursePlanId: { $in: planIds } }] }
    : { userId, courseId };

  const updateData = {
    progressPercentage: overallProgress,
    iscompleted: isCompleted,
  };

  const enrollment = await CourseEnrollment.findOne(enrollmentFilter);
  if (isCompleted && enrollment && !enrollment.iscompleted) {
    updateData.completedAt = new Date();
  }

  const updatedEnrollment = await CourseEnrollment.findOneAndUpdate(
    enrollmentFilter,
    { $set: updateData },
    { new: true }
  );

  // Immediately auto-generate the certificate when the course reaches 100% completion
  if (isCompleted) {
    try {
      const { autoGenerateCertificate } = await import('./certificateGeneratorHelper.js');
      await autoGenerateCertificate(userId, courseId);
    } catch (certErr) {
      console.error('[syncEnrollmentProgress] Failed to auto-generate certificate:', certErr?.message);
    }
  }

  return updatedEnrollment;
}