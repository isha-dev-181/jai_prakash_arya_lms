import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/user.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const findAnyAdminLike = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const users = await User.find({
      $or: [
        { email: /admin/i },
        { role: { $in: ['admin', 'super_admin'] } }
      ]
    }).select('fullName email role status isActive');
    console.log('ALL ADMIN-LIKE USERS:', JSON.stringify(users, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

findAnyAdminLike();
