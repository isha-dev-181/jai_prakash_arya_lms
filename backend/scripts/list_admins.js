import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/user.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const listAdmins = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const admins = await User.find({ role: { $in: ['admin', 'super_admin'] } }).select('fullName email role status isActive emailVerified is_verify');
    console.log('ADMIN USERS FOUND:', JSON.stringify(admins, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

listAdmins();
