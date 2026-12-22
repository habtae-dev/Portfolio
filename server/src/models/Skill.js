import mongoose from 'mongoose';

const { Schema } = mongoose;

export const SKILL_CATEGORIES = ['frontend', 'backend', 'database', 'tools'];
export const SKILL_LOCALIZED = ['name'];

const skillSchema = new Schema(
  {
    name: { type: Schema.Types.Mixed, default: () => ({}) },
    category: { type: String, enum: SKILL_CATEGORIES, default: 'frontend', index: true },
    proficiency: { type: Number, min: 0, max: 100, default: 70 },
    icon: String, // lucide icon name or image URL
    order: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model('Skill', skillSchema);
