import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    subject: { type: String, trim: true, maxlength: 200, default: '' },
    body: { type: String, required: true, trim: true, maxlength: 5000 },
    locale: { type: String, default: 'en' }, // language the visitor was using
    read: { type: Boolean, default: false, index: true },
    ip: String,
  },
  { timestamps: true }
);

export default mongoose.model('Message', messageSchema);
