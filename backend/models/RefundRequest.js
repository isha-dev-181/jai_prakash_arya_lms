import mongoose from 'mongoose';
const { Schema } = mongoose;

const refundRequestSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  enrollmentId: { type: Schema.Types.ObjectId, ref: 'CourseEnrollment', required: true },
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', default: null },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course' },
  amount: { type: Number, default: 0 },
  reason: { type: String, required: true },
  details: { type: String, default: '' },
  upiId: { type: String, default: '' },
  bankDetails: {
    accountNumber: { type: String, default: '' },
    ifsc: { type: String, default: '' },
    accountHolderName: { type: String, default: '' }
  },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'processed'], default: 'pending' },
  adminNotes: { type: String, default: '' },
  processedAt: { type: Date }
}, { timestamps: true });

const RefundRequest = mongoose.models.RefundRequest || mongoose.model('RefundRequest', refundRequestSchema);
export default RefundRequest;
