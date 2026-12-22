import mongoose from 'mongoose';

const { Schema } = mongoose;
const L = { type: Schema.Types.Mixed, default: () => ({}) }; // { en, am, ... }

export const PROFILE_LOCALIZED = [
  'name', 'title', 'tagline', 'bio', 'aboutBio', 'location', 'availability',
  'titles', 'metrics.label', 'portrait.alt',
];

const profileSchema = new Schema(
  {
    key: { type: String, default: 'singleton', unique: true },
    name: L,
    title: L,
    tagline: L,
    bio: L,
    aboutBio: L,
    location: L,
    availability: L,
    titles: { type: [Schema.Types.Mixed], default: [] }, // typewriter lines
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    socials: {
      github: String, linkedin: String, twitter: String, telegram: String, website: String,
    },
    portrait: {
      image: String,
      secondaryImage: String,
      alt: L,
      motionPreset: {
        type: String,
        enum: ['static', 'tilt', 'tilt-breathe', 'shader'],
        default: 'tilt-breathe',
      },
      motionClip: String,
    },
    resumes: { type: Schema.Types.Mixed, default: () => ({}) }, // { en: '/uploads/resumes/..pdf' }
    metrics: {
      type: [{ label: L, value: { type: Number, default: 0 }, suffix: { type: String, default: '' }, _id: false }],
      default: [],
    },
    yearsExperience: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false }
);

profileSchema.statics.getSingleton = async function () {
  return this.findOneAndUpdate({ key: 'singleton' }, { $setOnInsert: { key: 'singleton' } }, { upsert: true, new: true });
};

export default mongoose.model('Profile', profileSchema);
