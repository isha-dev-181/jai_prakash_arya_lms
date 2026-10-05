/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║           MIGRATION EMAIL CAMPAIGN SCRIPT                   ║
 * ║  Targets specifically those who were migrated.              ║
 * ╚══════════════════════════════════════════════════════════════╝
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import emailService from '../utils/emailService.js';

// ── CONFIG ────────────────────────────────────────────────────────────────────
const TARGET_COURSE_ID = '6a1f02677a8d1f8e480a783a';
// ─────────────────────────────────────────────────────────────────────────────

const { Schema } = mongoose;
const userSchema = new Schema({ fullName: String, email: String }, { timestamps: true, strict: false });
const enrollmentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    courseId: Schema.Types.ObjectId,
    enrollmentSource: String
}, { timestamps: true, strict: false });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const CourseEnrollment = mongoose.models.CourseEnrollment || mongoose.model('CourseEnrollment', enrollmentSchema);

const HTML_TEMPLATE = (name, email, passwordText) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Divyam Fincap Services</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7f6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #e0e0e0; }
        .header { background-color: #000000; color: #ffffff; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 28px; letter-spacing: 2px; }
        .content { padding: 40px; line-height: 1.6; }
        .greeting { font-size: 20px; font-weight: bold; margin-bottom: 20px; color: #000; }
        .credentials { background-color: #f9f9f9; border-left: 4px solid #93bb3d; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .credentials p { margin: 5px 0; font-family: monospace; font-size: 15px; }
        .info-box { background-color: #f1f8e9; border: 1px solid #93bb3d; padding: 20px; border-radius: 8px; margin: 30px 0; }
        .info-box h3 { margin-top: 0; color: #2e7d32; font-size: 18px; }
        .download-box { background-color: #000; color: #fff; padding: 25px; border-radius: 8px; text-align: center; margin: 30px 0; }
        .download-box h3 { margin-top: 0; color: #93bb3d; }
        .badge-container { margin-top: 20px; }
        .badge { display: inline-block; margin: 10px; }
        .footer { padding: 20px; text-align: center; font-size: 13px; color: #888; background-color: #f9f9f9; border-top: 1px solid #eee; }
        .support-link { color: #93bb3d; text-decoration: none; font-weight: bold; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>DIVYAM FINCAP SERVICES</h1>
            <p>Empowering Your Learning Journey</p>
        </div>
        <div class="content">
            <div class="greeting">Hi ${name},</div>
            <p>Congratulations! You have been successfully enrolled in the <strong>AI Live Classes</strong>.</p>
            
            <p>We have migrated your enrollment to the new course. Below are your access details:</p>

            <div class="credentials">
                <p><strong>Login Email:</strong> ${email}</p>
                <p><strong>Password:</strong> Use your existing account password</p>
            </div>

            <div class="info-box">
                <h3>📢 Live Class Access</h3>
                <p>To attend the live sessions, please join the <strong>Chat Community</strong> inside the app. You will find all the <strong>Zoom links</strong> and schedules posted there directly.</p>
            </div>

            <div class="download-box">
                <h3>Access the Divyam Platform</h3>
                <p>Access your course online anytime.</p>
                <div class="badge-container">
                    <a href="https://learning.divyamfin.com" style="display:inline-block; padding:10px 20px; background:#4338ca; color:#fff; border-radius:6px; text-decoration:none; font-weight:bold;">🌐 Web Portal</a>
                </div>
            </div>
            
            <p>For any queries, contact us at <a href="mailto:support@divyamfin.com" class="support-link">support@divyamfin.com</a>.</p>

            <p>Happy Learning!<br>Team Divyam</p>
        </div>
        <div class="footer">
            &copy; 2026 Divyam. All rights reserved.
        </div>
    </div>
</body>
</html>
`;

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔌 Connected to MongoDB\n');

    console.log(`🔍 Finding all migrated enrollments...`);
    const enrollments = await CourseEnrollment.find({
        courseId: TARGET_COURSE_ID,
        enrollmentSource: 'migration'
    }).populate('userId');

    console.log(`📊 Found ${enrollments.length} migrated students.\n`);

    for (let i = 0; i < enrollments.length; i++) {
        const enr = enrollments[i];
        const user = enr.userId;
        if (!user || !user.email) continue;

        const name = user.fullName || 'Student';
        const email = user.email.toLowerCase().trim();

        console.log(`[${i + 1}/${enrollments.length}] ✉️ Sending to: ${email}`);

        try {
            await emailService.getTransporter("transactional").sendMail({
                from: emailService.getFrom("transactional"),
                to: email,
                subject: 'Welcome to Divyam Fincap Services – AI Live Classes Access (Migration)',
                html: HTML_TEMPLATE(name, email, "Your existing account password")
            });
            await new Promise(r => setTimeout(r, 100));
        } catch (err) {
            console.error(`❌ Failed: ${email} -> ${err.message}`);
        }
    }

    console.log('\n✅ Emails sent!');
    await mongoose.disconnect();
}

main().catch(console.error);
