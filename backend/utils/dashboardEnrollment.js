/**
 * Expand course / bundle / plan enrollments into dashboard course rows
 * and distinct course IDs (aligned with checkout my-enrollments semantics).
 */

function courseKey(course) {
  if (!course) return null;
  const id = course._id ?? course;
  return id != null ? String(id) : null;
}

function addCourseRow(rows, seen, course, progress, enrolledAt) {
  const key = courseKey(course);
  if (!key || seen.has(key)) return;
  seen.add(key);
  const c = typeof course === 'object' && course._id ? course : { _id: course };
  rows.push({
    courseId: c._id,
    title: c.title || 'Enrolled Course',
    thumbnail: c.thumbnail,
    progress: progress || 0,
    enrolledAt,
  });
}

function collectCourseIds(ids, course) {
  const key = courseKey(course);
  if (key) ids.add(key);
}

/**
 * @param {Array} enrollments - lean enrollments with populated refs
 * @returns {{ activeCourses: object[], enrolledCourseIds: import('mongoose').Types.ObjectId[] }}
 */
export function buildDashboardCourseViews(enrollments) {
  const activeCourses = [];
  const seen = new Set();
  const idStrings = new Set();

  for (const e of enrollments || []) {
    if (e.status !== 'active') continue;
    const progress = e.progressPercentage || 0;
    const enrolledAt = e.enrolledAt;

    if (e.type === 'course' && e.courseId) {
      addCourseRow(activeCourses, seen, e.courseId, progress, enrolledAt);
      collectCourseIds(idStrings, e.courseId);
    } else if (e.type === 'courseBundle' && e.courseBundleId) {
      const bundleCourses = e.courseBundleId.courses || [];
      for (const course of bundleCourses) {
        addCourseRow(activeCourses, seen, course, progress, enrolledAt);
        collectCourseIds(idStrings, course);
      }
    } else if (e.type === 'coursePlan' && e.coursePlanId) {
      const planCourse =
        e.coursePlanId.courseId && typeof e.coursePlanId.courseId === 'object'
          ? e.coursePlanId.courseId
          : e.courseId;
      if (planCourse) {
        addCourseRow(activeCourses, seen, planCourse, progress, enrolledAt);
        collectCourseIds(idStrings, planCourse);
      }
    } else if (e.courseId) {
      addCourseRow(activeCourses, seen, e.courseId, progress, enrolledAt);
      collectCourseIds(idStrings, e.courseId);
    }
  }

  // Include non-active enrollments' courses for assignment scoping (any access)
  for (const e of enrollments || []) {
    if (e.courseId) collectCourseIds(idStrings, e.courseId);
    if (e.type === 'courseBundle' && e.courseBundleId?.courses) {
      for (const course of e.courseBundleId.courses) collectCourseIds(idStrings, course);
    }
    if (e.type === 'coursePlan' && e.coursePlanId?.courseId) {
      collectCourseIds(idStrings, e.coursePlanId.courseId);
    }
  }

  const enrolledCourseIds = [...idStrings];

  return { activeCourses, enrolledCourseIds };
}