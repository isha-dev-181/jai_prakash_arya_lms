import mongoose from 'mongoose';

const permissionItemSchema = new mongoose.Schema(
  {
    read: { type: Boolean, default: true },
    create: { type: Boolean, default: false },
    update: { type: Boolean, default: false },
    delete: { type: Boolean, default: false },
    sales: { type: Boolean, default: false },
    tickets: { type: Boolean, default: false },
  },
  { _id: false }
);

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    key: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, default: '' },
    isSystem: { type: Boolean, default: false },
    permissions: {
      type: Map,
      of: permissionItemSchema,
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.models.Role || mongoose.model('Role', roleSchema);
