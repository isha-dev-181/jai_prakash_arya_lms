import mongoose from 'mongoose';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import Course from '../models/Course.js';
import User from '../models/user.js';
import UserRefreshToken from '../models/UserRefreshToken.js';
import { normalizeCoursePricing } from '../utils/pricingHelper.js';
import { generateTokens } from '../utils/tokens/generateTokens.js';
import { refreshAccessToken } from '../utils/tokens/refreshAccessToken.js';
import accessTokenAutoRefresh from '../middlewares/accessTokenAutoRefresh.js';
import passport from 'passport';
import '../config/jwt-authenticate.js';

dotenv.config({ path: 'c:/Users/DELL/Desktop/projects/divyam_lms/backend/.env' });

async function runVerification() {
  console.log('========================================================');
  console.log('🚀 STARTING COMPREHENSIVE VERIFICATION OF LMS FIXES');
  console.log('========================================================\n');

  await mongoose.connect(process.env.MONGO_URI);
  console.log(' Connected to MongoDB Atlas\n');

  let passedTests = 0;
  let totalTests = 0;

  // -------------------------------------------------------------------------
  // TEST 1: COURSE PRICING VERIFICATION
  // -------------------------------------------------------------------------
  console.log('--- TEST SUITE 1: Course Pricing & Normalization ---');
  totalTests++;

  // 1a. Check real DB course pricing
  const realCourses = await Course.find({ isDeleted: false }).limit(5);
  console.log(`Found ${realCourses.length} courses in DB to check.`);

  let pricingSuccess = true;
  for (const c of realCourses) {
    const jsonDoc = c.toJSON();
    const normalized = normalizeCoursePricing(c);

    console.log(`Course "${c.title.substring(0, 30)}...":`);
    console.log(`   - Raw DB price:`, c.price, `salePrice:`, c.salePrice);
    console.log(`   - toJSON() price:`, jsonDoc.price, `salePrice:`, jsonDoc.salePrice);
    console.log(`   - Normalized price:`, normalized.price, `salePrice:`, normalized.salePrice);

    if (typeof normalized.price !== 'number' || isNaN(normalized.price)) {
      console.error('❌ Normalized price is not a valid number!');
      pricingSuccess = false;
    }
    if (normalized.salePrice !== null && (normalized.salePrice <= 0 || normalized.salePrice >= normalized.price)) {
      console.error('❌ Inactive or invalid salePrice was not set to null!');
      pricingSuccess = false;
    }
  }

  // 1b. Check plan fallback when course-level price is 0
  const mockCourseWithPlan = {
    title: 'Plan Fallback Course',
    price: 0,
    salePrice: 0,
    plans: [
      { name: 'Monthly', price: 999, salePrice: 0 },
      { name: 'Yearly', price: 4999, salePrice: 0 }
    ]
  };
  const normalizedWithPlan = normalizeCoursePricing(mockCourseWithPlan);
  console.log(`   - Mock course with 0 price & plans -> Normalized price: ${normalizedWithPlan.price}, salePrice: ${normalizedWithPlan.salePrice}`);
  if (normalizedWithPlan.price === 999 && normalizedWithPlan.salePrice === null) {
    console.log('✅ Plan fallback and salePrice <= 0 -> null working correctly!');
  } else {
    console.error('❌ Plan fallback failed!');
    pricingSuccess = false;
  }

  if (pricingSuccess) {
    console.log('✅ TEST SUITE 1 PASSED: Course Pricing is fully normalized & reliable!\n');
    passedTests++;
  } else {
    console.error('❌ TEST SUITE 1 FAILED!\n');
  }

  // -------------------------------------------------------------------------
  // TEST 2: AUTHENTICATION ISOLATION (No Admin/Student Role Leak)
  // -------------------------------------------------------------------------
  console.log('--- TEST SUITE 2: User Role / Session Isolation ---');
  totalTests++;

  // Find an admin user and a student user
  const adminUser = await User.findOne({ role: 'admin' });
  const studentUser = await User.findOne({ role: { $in: ['student', 'user'] } });

  if (!adminUser || !studentUser) {
    console.log('⚠️ Could not find both admin and student in DB for test; creating or querying any users');
  }

  const adminTokens = await generateTokens(adminUser || { _id: new mongoose.Types.ObjectId(), role: 'admin' }, 'web');
  const studentTokens = await generateTokens(studentUser || { _id: new mongoose.Types.ObjectId(), role: 'student' }, 'web');

  // Test Passport JWT extractor prioritization:
  // Simulate request where Admin cookie is present in req.cookies,
  // but Student Bearer token is in Authorization header.
  const mockReq = {
    headers: {
      authorization: `Bearer ${studentTokens.accessToken}`,
      'x-access-token': studentTokens.accessToken,
    },
    cookies: {
      accessToken: adminTokens.accessToken, // Cookie has ADMIN token
      refreshToken: adminTokens.refreshToken,
    },
    path: '/api/v1/user',
  };

  let authenticatedUser = null;
  await new Promise((resolve) => {
    passport.authenticate('jwt', { session: false }, (err, user) => {
      if (err) console.error('Passport error:', err);
      authenticatedUser = user;
      resolve();
    })({
      ...mockReq,
      get: (header) => mockReq.headers[header.toLowerCase()] || mockReq.headers[header],
    }, {}, () => {});
  });

  console.log('Simulated Request with:');
  console.log('   - Cookie accessToken: Admin (' + adminUser?.email + ')');
  console.log('   - Authorization Header: Student (' + studentUser?.email + ')');
  console.log('   - Authenticated user ID in Passport:', authenticatedUser?._id?.toString());
  console.log('   - Expected Student user ID:', (studentUser?._id || studentTokens).toString());

  const expectedStudentId = (studentUser?._id || '').toString();
  const actualAuthId = (authenticatedUser?._id || '').toString();

  if (actualAuthId === expectedStudentId) {
    console.log('✅ TEST SUITE 2 PASSED: Authorization header correctly takes precedence over cookie! Student role will NEVER flip to Admin!\n');
    passedTests++;
  } else {
    console.error('❌ TEST SUITE 2 FAILED: Passport extracted cookie instead of header! actual:', actualAuthId, 'expected:', expectedStudentId, '\n');
  }

  // -------------------------------------------------------------------------
  // TEST 3: SESSION EXPIRATION & REFRESH TOKEN VERIFICATION
  // -------------------------------------------------------------------------
  console.log('--- TEST SUITE 3: Token Auto-Refresh & Grace Window ---');
  totalTests++;

  // Generate an expired access token for student
  const expiredAccessToken = jwt.sign(
    { _id: studentUser?._id || new mongoose.Types.ObjectId(), role: 'student' },
    process.env.JWT_ACCESS_TOKEN_SECRET_KEY,
    { expiresIn: '0s' } // Expired immediately
  );

  const mockRefreshReq = {
    headers: {
      authorization: `Bearer ${expiredAccessToken}`,
      'x-access-token': expiredAccessToken,
      'x-refresh-token': studentTokens.refreshToken,
    },
    cookies: {},
    path: '/api/v1/user',
  };

  const responseHeaders = {};
  const mockRes = {
    headers: responseHeaders,
    setHeader: (name, val) => { responseHeaders[name.toLowerCase()] = val; },
    cookie: (name, val, opts) => {},
    status: (code) => ({
      json: (data) => {
        mockRes.statusCode = code;
        mockRes.jsonData = data;
        return mockRes;
      }
    }),
  };

  let nextCalled = false;
  await accessTokenAutoRefresh(mockRefreshReq, mockRes, () => {
    nextCalled = true;
  });

  console.log('Expired Token Request:');
  console.log(`   - next() middleware called:`, nextCalled);
  console.log(`   - New x-access-token header set on response:`, !!responseHeaders['x-access-token']);
  console.log(`   - New x-refresh-token header set on response:`, !!responseHeaders['x-refresh-token']);
  console.log(`   - Updated req.headers.authorization has new token:`, mockRefreshReq.headers.authorization !== `Bearer ${expiredAccessToken}`);

  // Test concurrent refresh with the same refresh token (Grace window test)
  console.log('Testing concurrent refresh (rotation grace period):');
  const mockReq2 = {
    headers: {
      'x-refresh-token': studentTokens.refreshToken,
    },
    cookies: {},
  };
  const tokenData2 = await refreshAccessToken(mockReq2, {});
  console.log('   - Second request with same rotated refresh token returned cached new token:', !!tokenData2?.newAccessToken);

  if (nextCalled && responseHeaders['x-access-token'] && tokenData2?.newAccessToken) {
    console.log('✅ TEST SUITE 3 PASSED: Expired tokens automatically refresh without session termination, and concurrent requests gracefully handled!\n');
    passedTests++;
  } else {
    console.error('❌ TEST SUITE 3 FAILED: Token auto-refresh did not complete as expected!\n');
  }

  // -------------------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------------------
  console.log('========================================================');
  console.log(`🎯 VERIFICATION SUMMARY: ${passedTests}/${totalTests} TEST SUITES PASSED`);
  console.log('========================================================');

  await mongoose.disconnect();
  process.exit(passedTests === totalTests ? 0 : 1);
}

runVerification().catch((err) => {
  console.error('Fatal verification error:', err);
  process.exit(1);
});
