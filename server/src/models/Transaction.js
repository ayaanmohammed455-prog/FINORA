import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, required: true, trim: true },
  paymentMethod: { type: String, default: 'UPI' },
  date: { type: Date, required: true, default: Date.now },
  description: { type: String, default: '', maxlength: 500 },
  notes: { type: String, default: '', maxlength: 500 }
}, { timestamps: true });
schema.index({ userId: 1, date: -1 });
export default mongoose.model('Transaction', schema);
