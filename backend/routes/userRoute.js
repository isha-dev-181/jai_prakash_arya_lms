import express from 'express';
import {
  signup, updateProfile, login, getUserById, blockUser, changeUserPassword, forgotPassword, resetPassword, getMyProfile, deleteDocument, getUserDashboard, deleteUser, getOverviewDashboard, deleteEducation, createUserByAdmin, logoutAllSessions, updateFcmToken, sendTestNotification, banOrShadowBanUser, unbanUser,   listDeviceApprovalRequests,
  manageDeviceRequest, checkDeviceApprovalStatus, requestDeviceApproval,
  searchUsers, sendOtpviaemail, verifyOtpviaemail, googleLogin, updateUserRole,
  getAllUsersForAdmin, adminCreateNewUser, adminUpdateUser, toggleUserStatus, deleteUserByAdmin,
  refreshUserToken
} from '../controllers/userController.js';
import { getStudentWebProfile } from '../controllers/studentWebController.js';
import accessTokenAutoRefresh from '../middlewares/accessTokenAutoRefresh.js';
import { requireJwt } from '../middlewares/jwtAuth.js';
import { sendOtp, verifyOtp } from '../controllers/otpController.js';
import { upload } from '../middlewares/upload-middleware.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateResetPassword } from '../middlewares/validation.js';
import isUserBanned from '../middlewares/isUserBanned.js';
import DashboardController from '../controllers/dashboardController.js';
import dotenv from "dotenv"

dotenv.config();

const userRouter = express.Router();


userRouter.post('/signup', signup);
userRouter.post('/refresh-token', refreshUserToken);
userRouter.post('/forgot-password', forgotPassword);
//update-fcm-token (requires authentication — prevents notification hijacking)
userRouter.post('/fcm/update', accessTokenAutoRefresh, requireJwt, updateFcmToken);
//send-test-notification
userRouter.get('/send-test-notification', accessTokenAutoRefresh, requireJwt, isAdmin, sendTestNotification);

userRouter.post('/reset-password', validateResetPassword, resetPassword);
// userRouter.post('/change-password', changeUserPassword);
userRouter.post('/change-password', accessTokenAutoRefresh,
  requireJwt,
  isUserBanned,
  changeUserPassword
);
userRouter.post(
  '/create-user',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  createUserByAdmin
);



// profile update route
userRouter.get('/me', accessTokenAutoRefresh, requireJwt, isUserBanned, getMyProfile);
// Student LMS home data (JWT only — do not gate with isAdmin; legacy GET /dashboard/ was admin-only on prod)
userRouter.get(
  '/me/dashboard',
  accessTokenAutoRefresh,
  requireJwt,
  isUserBanned,
  DashboardController.getDashboard.bind(DashboardController)
);
// userRouter.put('/profile',upload.single("profilePicture"), accessTokenAutoRefresh, requireJwt,updateProfile);
userRouter.put(
  '/profile',
  upload.fields([
    { name: 'profilePicture', maxCount: 1 },
    { name: 'documentation', maxCount: 5 } // or more, adjust as needed
  ]),
  accessTokenAutoRefresh,
  requireJwt,
  isUserBanned,
  updateProfile
);
userRouter.delete('/documentation/:documentId',
  accessTokenAutoRefresh,
  requireJwt,
  isUserBanned,
  deleteDocument
);

userRouter.delete('/education/:educationId',
  accessTokenAutoRefresh,
  requireJwt,
  isUserBanned,
  deleteEducation
);

userRouter.get("/search", accessTokenAutoRefresh, requireJwt, searchUsers);

userRouter.post('/login', login);
userRouter.get('/user', accessTokenAutoRefresh, requireJwt, isUserBanned, getUserById);
userRouter.get('/student-web-profile/:id', accessTokenAutoRefresh, requireJwt, isUserBanned, getStudentWebProfile);
userRouter.put('/block-unblock', accessTokenAutoRefresh, requireJwt, isAdmin, blockUser);
userRouter.post('/send-otp', sendOtp);
userRouter.post('/verify-otp', verifyOtp);
userRouter.delete('/:id', accessTokenAutoRefresh, requireJwt, isUserBanned, deleteUser);
userRouter.get('/overview', accessTokenAutoRefresh, requireJwt, isAdmin, isUserBanned, getOverviewDashboard);

userRouter.post('/logout-all-sessions',
  accessTokenAutoRefresh,
  requireJwt,
  isUserBanned,
  logoutAllSessions
);
userRouter.put(
  '/ban-shadow-ban',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  banOrShadowBanUser
);
userRouter.put(
  '/unban-user',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  unbanUser
);
userRouter.put(
  '/:userId/role',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  updateUserRole
);

// Admin User & Role Management Routes
userRouter.get(
  '/admin/all-users',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  getAllUsersForAdmin
);
userRouter.post(
  '/admin/create-user-account',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  adminCreateNewUser
);
userRouter.put(
  '/admin/update-user/:id',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  adminUpdateUser
);
userRouter.put(
  '/admin/toggle-status/:id',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  toggleUserStatus
);
userRouter.delete(
  '/admin/delete-user/:id',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  deleteUserByAdmin
);

userRouter.get(
  '/device-approvals',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  listDeviceApprovalRequests
);

userRouter.post(
  '/device-approvals/manage',
  accessTokenAutoRefresh,
  requireJwt,
  isAdmin,
  manageDeviceRequest
);

userRouter.get(
  '/device-approval/status',
  accessTokenAutoRefresh,
  requireJwt,
  isUserBanned,
  checkDeviceApprovalStatus
);

userRouter.post(
  '/device-approval/request',
  accessTokenAutoRefresh,
  requireJwt,
  isUserBanned,
  requestDeviceApproval
);


userRouter.post('/sendotp', sendOtpviaemail);
userRouter.post('/google-login', googleLogin);
userRouter.post('/verifyotp', verifyOtpviaemail);


userRouter.get("/check-force-update",
  (req, res) => {
    //console.log("Checking force update...", process.env.APP_VERSION);
    //console.log("Force update status:", process.env.FORCE_UPDATE);
    //console.log("Force android update status:", process.env.ANDROID_FORCE_UPDATE);
    //console.log("Android Verzion :", process.env.ANDROID_APP_VERSION);
    res.json({
      APP_VERSION: process.env.APP_VERSION,
      FORCE_UPDATE: true,
      ANDROID_APP_VERSION: process.env.ANDROID_APP_VERSION,
      ANDROID_FORCE_UPDATE: true,
      IOS_APP_VERSION: process.env.IOS_APP_VERSION,
      IOS_FORCE_UPDATE: true
    });
  },
);


export default userRouter;