import mongoose from 'mongoose';

const leadStageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  order: {
    type: Number,
    default: 0,
  },
  color: {
    type: String,
    default: 'primary',
  },
  isSystem: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

const LeadStage = mongoose.model('LeadStage', leadStageSchema);
export default LeadStage;
