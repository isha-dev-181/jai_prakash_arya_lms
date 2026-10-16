import mongoose from 'mongoose';

const formFieldSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: {
    type: String,
    enum: ['text', 'email', 'number', 'dropdown', 'textarea', 'checkbox'],
    default: 'text',
  },
  required: { type: Boolean, default: false },
  options: [{ type: String }], // Comma separated or array of strings for dropdown
  placeholder: { type: String, default: '' },
}, { _id: false });

const leadFormSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
    trim: true,
  },
  fields: [formFieldSchema],
  submitButtonText: {
    type: String,
    default: 'Submit Request',
  },
  themeColor: {
    type: String,
    enum: ['brand', 'emerald', 'purple', 'rose', 'amber', 'slate'],
    default: 'brand',
  },
  position: {
    type: String,
    enum: ['center', 'left', 'right'],
    default: 'center',
  },
  badgeText: {
    type: String,
    default: '',
  },
  successMessage: {
    type: String,
    default: 'Form submitted successfully! Thank you for reaching out.',
  },
  redirectUrl: {
    type: String,
    default: '',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  submissionsCount: {
    type: Number,
    default: 0,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  whatsappNotificationNumber: {
    type: String,
    default: '9173340535',
    trim: true,
  },
  sendWhatsAppAlert: {
    type: Boolean,
    default: true,
  }
}, { timestamps: true });

const LeadForm = mongoose.model('LeadForm', leadFormSchema);
export default LeadForm;
