import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/user.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const resetAdmin = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error('No MONGO_URI found in .env');
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const adminEmails = ['admin@divyamfincap.com', 'admin@divyamfincap.com'];
    const newPassword = 'Admin@123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    for (const email of adminEmails) {
      let adminUser = await User.findOne({ email });

      if (adminUser) {
        adminUser.password = hashedPassword;
        adminUser.role = 'admin';
        adminUser.is_verify = true;
        adminUser.emailVerified = true;
        adminUser.isActive = true;
        adminUser.status = 'active';
        adminUser.skipDeviceApproval = true;
        adminUser.isBanned = false;
        await adminUser.save();
        console.log(`Admin user ${email} password reset successfully to: ${newPassword}`);
      } else {
        adminUser = new User({
          fullName: 'Admin',
          email,
          password: hashedPassword,
          role: 'admin',
          is_verify: true,
          emailVerified: true,
          isActive: true,
          status: 'active',
          skipDeviceApproval: true
        });
        await adminUser.save();
        console.log(`Admin user ${email} created with password: ${newPassword}`);
      }
    }

    console.log('\n--- ADMIN CREDENTIALS ---');
    console.log('Email: admin@divyamfincap.com (or admin@divyamfincap.com)');
    console.log('Password: Admin@123');
    console.log('-------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('Error resetting admin:', error);
    process.exit(1);
  }
};

resetAdmin();
