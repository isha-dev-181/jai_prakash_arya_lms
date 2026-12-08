import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const FRONTEND_URL = process.env.FRONTEND_URL || "https://learning.divyamfin.com";
const SUPPORT_EMAIL = process.env.EMAIL_FROM || process.env.SMTP_USER || process.env.SupportEmail || "support@divyamfin.com";

/**
 * Shared Divyam UI email shell with inline styles (Gmail-safe) and italic display headings.
 */
function buildEmailLayout({ title, eyebrow, heading, bodyHtml, footerNote = "This is an automated email, please do not reply." }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Divyam Fincap Services</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #0f172a;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f1f5f9;">
    <tr>
      <td style="padding: 36px 16px;">
        <table role="presentation" style="width: 100%; max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);">
          <!-- Subtle Brand Header -->
          <tr>
            <td style="padding: 22px 36px 16px 36px; border-bottom: 1px solid #e2e8f0;">
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="font-size: 13px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #0f172a;">
                    DIVYAM <span style="color: #003375;">FINCAP</span>
                  </td>
                  <td style="text-align: right; font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: #64748b;">
                    Learning Portal
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 32px 36px 36px 36px;">
              ${
                eyebrow
                  ? `<p style="margin: 0 0 8px 0; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #003375;">${eyebrow}</p>`
                  : ""
              }
              <h1 style="margin: 0 0 16px 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 26px; line-height: 1.25; font-weight: 700; font-style: normal; color: #0f172a;">
                ${heading}
              </h1>
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 36px; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; color: #0f172a;">
                Divyam Fincap Services
              </p>
              <p style="margin: 0; font-size: 12px; color: #64748b; line-height: 1.5;">
                ${footerNote}<br>
                Need help? Contact <a href="mailto:${SUPPORT_EMAIL}" style="color: #003375; text-decoration: none; font-weight: 600;">${SUPPORT_EMAIL}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * EmailService handles sending different types of emails.
 * Uses SMTP_USER / SMTP_PASS when configured, falling back to role-specific credentials.
 */
class EmailService {
  constructor() {
    const port = Number(process.env.SMTP_PORT) || 587;
    const secure = port === 465 ? true : process.env.SMTP_SECURE === "true";

    const createTransportConfig = (user, pass) => ({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: { user, pass },
    });

    const defaultUser = process.env.SMTP_USER;
    const defaultPass = process.env.SMTP_PASS;

    this.transporters = {
      transactional: nodemailer.createTransport(
        createTransportConfig(
          defaultUser || process.env.TransactionalEmail,
          defaultPass || process.env.TransactionalEmailPass
        )
      ),
      founder: nodemailer.createTransport(
        createTransportConfig(
          defaultUser || process.env.FounderEmail,
          defaultPass || process.env.FounderEmailPass
        )
      ),
      support: nodemailer.createTransport(
        createTransportConfig(
          defaultUser || process.env.SupportEmail,
          defaultPass || process.env.SupportEmailPass
        )
      ),
    };
  }

  /**
   * Helper to get the correct "from" field for each type of email.
   */
  getFrom(type = "transactional") {
    const primaryFrom = process.env.EMAIL_FROM || process.env.SMTP_USER;
    if (primaryFrom) {
      return `"Divyam Fincap Services" <${primaryFrom}>`;
    }
    switch (type) {
      case "transactional":
        return `"Divyam Fincap Services" <${process.env.TransactionalEmail || "noreply@divyamfin.com"}>`;
      case "founder":
        return `"Divyam Fincap Services" <${process.env.FounderEmail || "sahil@divyamfin.com"}>`;
      case "support":
        return `"Divyam Fincap Services" <${process.env.SupportEmail || "support@divyamfin.com"}>`;
      default:
        return `"Divyam Fincap Services" <${process.env.TransactionalEmail || "noreply@divyamfin.com"}>`;
    }
  }

  /**
   * Helper to get the correct transporter for each type of email.
   */
  getTransporter(type = "transactional") {
    if (type === "transactional") return this.transporters.transactional;
    if (type === "founder") return this.transporters.founder;
    if (type === "support") return this.transporters.support;
    return this.transporters.transactional;
  }

  /**
   * Send OTP/verification email (Transactional)
   */
  async sendOtpEmail(email, otp, userName = 'User') {
    const mailOptions = {
      from: this.getFrom("transactional"),
      to: email,
      subject: 'Your OTP for Verification',
      html: buildEmailLayout({
        title: "OTP Verification",
        eyebrow: "ACCOUNT VERIFICATION",
        heading: "Verify your email address",
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #334155;">
            Hello <strong style="color: #0f172a;">${userName}</strong>,
          </p>
          <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.6; color: #475569;">
            Use the One-Time Password (OTP) below to complete your verification:
          </p>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #003375; border-radius: 10px; padding: 18px 24px; margin: 24px 0; text-align: center;">
            <span style="font-size: 28px; font-weight: 700; letter-spacing: 0.22em; color: #003375;">${otp}</span>
          </div>
          <p style="margin: 0 0 12px 0; font-size: 14px; line-height: 1.6; color: #475569;">
            This OTP is valid for <strong>10 minutes</strong>.
          </p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #64748b;">
            If you didn’t request this OTP, you can safely ignore this email.
          </p>
        `,
      }),
    };

    try {
      const info = await this.getTransporter("transactional").sendMail(mailOptions);
      //console.log('✅ OTP email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Error sending OTP email:', error);
      throw new Error(`Failed to send OTP email: ${error.message}`);
    }
  }

  /**
   * Send password reset email (Transactional)
   */
  async sendPasswordResetEmail(email, resetToken, userName, frontendUrl = FRONTEND_URL) {
    const baseUrl = (frontendUrl || FRONTEND_URL).replace(/\/+$/, "");
    const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: this.getFrom("transactional"),
      to: email,
      subject: "Password Reset Request",
      html: buildEmailLayout({
        title: "Password Reset",
        eyebrow: "FORGOT PASSWORD?",
        heading: "Reset your password",
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #334155;">
            Hello <strong style="color: #0f172a;">${userName}</strong>,
          </p>
          <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #475569;">
            We received a request to reset the password for your Divyam account. Click the button below to create a new password.
          </p>

          <table role="presentation" style="margin: 28px 0;">
            <tr>
              <td>
                <a href="${resetUrl}" style="display: inline-block; padding: 14px 28px; background-color: #003375; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase;">
                  Reset My Password
                </a>
              </td>
            </tr>
          </table>

          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 20px; margin: 24px 0;">
            <p style="margin: 0 0 8px 0; font-size: 13px; color: #475569;">
              If the button doesn't work, copy and paste this link into your browser:
            </p>
            <p style="margin: 0; word-break: break-all; font-size: 13px;">
              <a href="${resetUrl}" style="color: #003375; text-decoration: underline;">${resetUrl}</a>
            </p>
          </div>

          <div style="border-left: 4px solid #003375; background-color: #ebf4ff; padding: 14px 18px; border-radius: 0 8px 8px 0; margin: 24px 0;">
            <p style="margin: 0 0 4px 0; font-size: 13px; color: #00295e; font-weight: 700;">
              Important Security Notice
            </p>
            <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #1e3a8a;">
              This reset link will expire in <strong>1 hour</strong> for your security.
            </p>
          </div>

          <p style="margin: 20px 0 0 0; font-size: 14px; line-height: 1.6; color: #64748b;">
            If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
          </p>
        `,
      }),
    };

    try {
      const info = await this.getTransporter("transactional").sendMail(mailOptions);
      //console.log("✅ Password reset email sent:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("❌ Error sending email:", error);
      throw new Error(`Failed to send reset email: ${error.message}`);
    }
  }

  /**
   * Send order confirmation email (Transactional)
   */
  async sendOrderConfirmationEmail(email, name, password) {
    console?.log("Sending order confirmation email to:", email);
    const loginBlock =
      password !== null && password !== undefined && password !== ""
        ? `
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #003375; border-radius: 10px; padding: 16px 20px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #003375;">Your Login Details</p>
            <p style="margin: 0 0 4px 0; font-size: 14px; color: #334155;"><strong>Email:</strong> ${email}</p>
            <p style="margin: 0 0 16px 0; font-size: 14px; color: #334155;"><strong>Password:</strong> ${password}</p>
            <a href="${FRONTEND_URL}/login" style="display: inline-block; padding: 12px 24px; background-color: #003375; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em;">
              Login to Your Account
            </a>
          </div>
        `
        : "";

    const mailOptions = {
      from: this.getFrom("transactional"),
      to: email,
      subject: "Course Enrollment Confirmation",
      html: buildEmailLayout({
        title: "Course Enrollment Confirmation",
        eyebrow: "ENROLLMENT CONFIRMED",
        heading: "Welcome to your new course",
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #334155;">
            Hello <strong style="color: #0f172a;">${name}</strong>,
          </p>
          <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.6; color: #475569;">
            Thank you for enrolling in our course(s)! Your enrollment is now confirmed and you can start learning right away.
          </p>
          ${loginBlock}
          <p style="margin: 0 0 12px 0; font-size: 14px; line-height: 1.6; color: #475569;">
            Once logged in, you can access your enrolled courses from your dashboard and begin your learning journey.
          </p>
        `,
      }),
    };

    try {
      const info = await this.getTransporter("transactional").sendMail(mailOptions);
      //console.log("✅ Order confirmation email sent:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("❌ Error sending email:", error);
      throw new Error(
        `Failed to send order confirmation email: ${error.message}`
      );
    }
  }

  /**
   * Send enrollment mail (not order confirmation, just enrollment info)
   * Uses the same design as the welcome mail (with login info if needed).
   */
  async sendEnrollmentMail(email, name, courseTitle) {
    const mailOptions = {
      from: this.getFrom("transactional"),
      to: email,
      subject: "Welcome to Divyam Fincap Services – Enrollment Successful!",
      html: buildEmailLayout({
        title: "Enrollment Successful",
        eyebrow: "COURSE ENROLLMENT",
        heading: "You're enrolled and ready to learn",
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #334155;">
            Hi <strong style="color: #0f172a;">${name}</strong>,
          </p>
          <p style="margin: 0 0 12px 0; font-size: 15px; line-height: 1.6; color: #475569;">
            Congratulations! You have been successfully enrolled in:
          </p>
          <p style="margin: 0 0 22px 0; font-size: 18px; font-weight: 700; color: #003375;">
            ${courseTitle || "Your Course"}
          </p>
          <div style="background-color: #f8fafc; border-left: 4px solid #003375; padding: 16px 20px; border-radius: 0 10px 10px 0; margin: 20px 0;">
            <p style="margin: 0; font-size: 15px; font-style: normal; line-height: 1.6; color: #334155;">
              We're thrilled to have you join us. This course is designed to be hands-on: watch, practice, and connect with our community whenever you need help.
            </p>
          </div>
          <table role="presentation" style="margin: 28px 0;">
            <tr>
              <td>
                <a href="${FRONTEND_URL}/login" style="display: inline-block; padding: 14px 28px; background-color: #003375; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase;">
                  Start Learning Now
                </a>
              </td>
            </tr>
          </table>
          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0 0 4px 0; font-size: 14px; color: #475569;">Happy learning!</p>
            <p style="margin: 0; font-size: 15px; font-weight: 700; color: #001738;">Arpit Kabra</p>
          </div>
        `,
      }),
    };

    try {
      const info = await this.getTransporter("transactional").sendMail(mailOptions);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("❌ Error sending enrollment mail:", error);
      throw new Error(`Failed to send enrollment mail: ${error.message}`);
    }
  }

  /**
   * Send event registration email (Founder for event/casual, Transactional if login details)
   * If password is provided, it's a new user, so use transactional. Otherwise, use founder.
   */
  async sendEventRegistrationEmail(email, name, eventDetails, password = null) {
    // If password is present, it's a transactional email (new user), else it's a founder/casual info email
    const fromType = password ? "transactional" : "founder";
    const onlineDetails = eventDetails.onlineLink
      ? `
          <li style="margin-bottom: 6px;"><strong>Platform:</strong> ${eventDetails.onlineLink.platform}</li>
          <li style="margin-bottom: 6px;"><strong>Meeting URL:</strong> <a href="${eventDetails.onlineLink.url}" target="_blank" style="color: #003375;">Join</a></li>
          ${eventDetails.onlineLink.meetingId ? `<li style="margin-bottom: 6px;"><strong>Meeting ID:</strong> ${eventDetails.onlineLink.meetingId}</li>` : ""}
          ${eventDetails.onlineLink.password ? `<li style="margin-bottom: 6px;"><strong>Password:</strong> ${eventDetails.onlineLink.password}</li>` : ""}
        `
      : "";
    const passwordBlock = password
      ? `
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #003375; border-radius: 10px; padding: 16px 20px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #003375;">Your Login Details</p>
            <p style="margin: 0 0 4px 0; font-size: 14px; color: #334155;"><strong>Email:</strong> ${email}</p>
            <p style="margin: 0; font-size: 14px; color: #334155;"><strong>Password:</strong> ${password}</p>
          </div>
        `
      : "";

    const mailOptions = {
      from: this.getFrom(fromType),
      to: email,
      subject: `Registration Confirmation for ${eventDetails.title}`,
      html: buildEmailLayout({
        title: "Event Registration Confirmation",
        eyebrow: "EVENT REGISTRATION",
        heading: "You're registered for the event",
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #334155;">
            Hello <strong style="color: #0f172a;">${name}</strong>,
          </p>
          <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.6; color: #475569;">
            Thank you for registering for <strong>${eventDetails.title}</strong>.
          </p>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 20px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #001738;">Event Details</p>
            <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #334155; line-height: 1.6;">
              <li style="margin-bottom: 6px;"><strong>Date:</strong> ${eventDetails.startDate}</li>
              <li style="margin-bottom: 6px;"><strong>Location:</strong> ${eventDetails.venue.address}, ${eventDetails.venue.city}, ${eventDetails.venue.country}</li>
              ${onlineDetails}
            </ul>
          </div>
          ${passwordBlock}
        `,
      }),
    };

    try {
      const info = await this.getTransporter(fromType).sendMail(mailOptions);
      //console.log("✅ Event registration email sent:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("❌ Error sending email:", error);
      throw new Error(
        `Failed to send event registration email: ${error.message}`
      );
    }
  }

  /**
   * Send job proposal email to job creator (job feature is user-to-user, not from Divyam)
   * This email is sent from the applicant to the job creator, using the applicant's email as the "from" address.
   * Divyam only relays the email, it is not a proposal to Divyam.
   */
  async sendJobProposalEmail(jobCreatorEmail, jobCreatorName, jobTitle, proposalDetails, applicant) {
    // applicant: { name, email }
    const attachments = [];
    if (proposalDetails.cv) {
      attachments.push({
        filename: "CV.pdf",
        path: proposalDetails.cv, // Should be a file path or URL accessible to the server
      });
    }

    const mailOptions = {
      from: this.getFrom("support"),
      to: jobCreatorEmail,
      replyTo: applicant.email,
      subject: `New Proposal for Your Job: "${jobTitle}" from ${applicant.name}`,
      html: buildEmailLayout({
        title: "New Job Proposal",
        eyebrow: "JOB PROPOSAL",
        heading: "New proposal for your job",
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; color: #334155;">
            Hello <strong style="color: #0f172a;">${jobCreatorName}</strong>,
          </p>
          <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.6; color: #475569;">
            <strong>${applicant.name}</strong> has submitted a proposal for your job post: <strong>${jobTitle}</strong>.
          </p>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 20px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #001738;">Proposal Details</p>
            <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: #334155; line-height: 1.6;">
              <li style="margin-bottom: 6px;"><strong>Cover Letter:</strong> ${proposalDetails.coverLetter || "N/A"}</li>
              <li style="margin-bottom: 6px;"><strong>Proposed Amount:</strong> ${proposalDetails.proposedAmount || "N/A"}</li>
              <li style="margin-bottom: 6px;"><strong>Status:</strong> ${proposalDetails.status || "pending"}</li>
              <li style="margin-bottom: 6px;"><strong>Submitted At:</strong> ${proposalDetails.submittedAt ? new Date(proposalDetails.submittedAt).toLocaleString() : "N/A"}</li>
              <li><strong>Applicant Email:</strong> ${applicant.email}</li>
            </ul>
          </div>
          ${proposalDetails.cv ? `<p style="margin: 0 0 12px 0; font-size: 14px; color: #334155;"><strong>CV is attached to this email.</strong></p>` : ""}
          <p style="margin: 0; font-size: 14px; color: #475569;">
            You can reply directly to this email to contact the applicant.
          </p>
        `,
      }),
      attachments,
    };

    try {
      const info = await this.getTransporter("support").sendMail(mailOptions);
      //console.log("✅ Job proposal email relayed to job creator:", info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error("❌ Error relaying job proposal email:", error);
      throw new Error(`Failed to relay job proposal email: ${error.message}`);
    }
  }
}

export default new EmailService();
