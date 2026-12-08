import express from 'express';
import passport from 'passport';
import accessTokenAutoRefresh from '../middlewares/accessTokenAutoRefresh.js';
import { requireCourseDeviceApproval } from '../middlewares/requireDeviceApproval.js';

import {
  getLessonProgress,
  updateLessonProgress,
  completeLessonProgress,
  getCourseProgress,
  getCourseProgressSummary,
  getUserProgressOverview,
  initializeLessonProgress,
  resetLessonProgress,
  getCourseLessonsStatus
} from '../controllers/ProgressController.js';

const router = express.Router();

// Routes
router.get('/overview',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  getUserProgressOverview
);

router.get('/courses/:courseId/progress-summary',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  requireCourseDeviceApproval,
  getCourseProgressSummary
);

router.get('/courses/:courseId/lessons/:lessonId/progress',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  requireCourseDeviceApproval,
  getLessonProgress
);

router.patch('/courses/:courseId/lessons/:lessonId/progress',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  requireCourseDeviceApproval,
  updateLessonProgress
);

router.post('/:courseId/:lessonId/complete',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  requireCourseDeviceApproval,
  completeLessonProgress
);

router.get('/:courseId/progress',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  requireCourseDeviceApproval,
  getCourseProgress
);

router.post('/:courseId/:lessonId/initialize',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  requireCourseDeviceApproval,
  initializeLessonProgress
);

router.delete('/:courseId/:lessonId/reset',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  requireCourseDeviceApproval,
  resetLessonProgress
);

// IDOR protection: only self or admin can check lessons status
router.get('/api/course-status/:courseId/:userId',
  accessTokenAutoRefresh,
  passport.authenticate('jwt', { session: false }),
  (req, res, next) => {
    const requesterId = req.user?._id?.toString();
    const targetUserId = req.params.userId;
    const role = req.user?.role;
    if (requesterId === targetUserId || role === 'admin' || role === 'super_admin') {
      return next();
    }
    return res.status(403).json({ success: false, message: 'Access denied: unauthorized access to other user progress' });
  },
  requireCourseDeviceApproval,
  getCourseLessonsStatus
);

export default router;
