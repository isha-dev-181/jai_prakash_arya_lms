import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/user.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const setupAdmin = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error('No MONGO_URI found in .env');
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const email = 'admin@divyamfincap.com';
    const password = 'Admin@123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let adminUser = await User.findOne({ email });

    if (adminUser) {
      adminUser.password = hashedPassword;
      adminUser.role = 'admin';
      adminUser.is_verify = true;
      adminUser.emailVerified = true;
      adminUser.isActive = true;
      await adminUser.save();
      console.log('Admin user updated successfully');
    } else {
      adminUser = new User({
        fullName: 'Admin',
        email,
        password: hashedPassword,
        role: 'admin',
        is_verify: true,
        emailVerified: true,
        isActive: true
      });
      await adminUser.save();
      console.log('Admin user created successfully');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error setting up admin:', error);
    process.exit(1);
  }
};

setupAdmin();
