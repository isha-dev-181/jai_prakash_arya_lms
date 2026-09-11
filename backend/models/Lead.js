import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: '',
  },
  phone: {
    type: String,
    trim: true,
    default: '',
  },
  company: {
    type: String,
    trim: true,
    default: '',
  },
  stage: {
    type: String,
    default: 'NEW LEAD',
    trim: true,
  },
  value: {
    type: Number,
    default: 0,
  },
  source: {
    type: String,
    default: 'Direct',
    trim: true,
  },
  formId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LeadForm',
    default: null,
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0,
  },
  notes: [{
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],
  reminder: {
    enabled: { type: Boolean, default: false },
    remindAt: { type: Date, default: null },
    notificationTone: { type: String, default: 'Chime' },
    volume: { type: Number, default: 80 },
    isCompleted: { type: Boolean, default: false },
    note: { type: String, default: '' },
    lastNotifiedAt: { type: Date, default: null }
  },
  followups: [{
    scheduledAt: { type: Date, default: Date.now },
    channel: {
      type: String,
      enum: ['whatsapp', 'email', 'call', 'sms', 'internal'],
      default: 'whatsapp'
    },
    message: { type: String, default: '' },
    autoSend: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['PENDING', 'SENT', 'COMPLETED', 'CANCELLED'],
      default: 'PENDING'
    },
    createdAt: { type: Date, default: Date.now },
    sentAt: { type: Date, default: null }
  }],
  activityLogs: [{
    action: { type: String, required: true },
    details: { type: String, default: '' },
    performedBy: { type: String, default: 'Admin' },
    createdAt: { type: Date, default: Date.now }
  }],
  customData: {
    type: Map,
    of: String,
    default: {},
  },
  assignedTo: {
    type: String,
    default: '',
  },
  isDeleted: {
    type: Boolean,
    default: false,
  }
}, { timestamps: true });

const Lead = mongoose.model('Lead', leadSchema);
export default Lead;
