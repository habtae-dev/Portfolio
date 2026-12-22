import mongoose from 'mongoose';

const { Schema } = mongoose;
const L = { type: Schema.Types.Mixed, default: () => ({}) };

export const EXPERIENCE_LOCALIZED = ['title', 'organization', 'location', 'description'];

const experienceSchema = new Schema(
  {
    type: { type: String, enum: ['work', 'education', 'milestone'], default: 'work' },
    title: L,
    organization: L,
    location: L,
    description: L,
    startDate: { type: Date, required: true },
    endDate: Date,
    current: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model('Experience', experienceSchema);
