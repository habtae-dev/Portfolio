import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const { Schema } = mongoose;
const L = { type: Schema.Types.Mixed, default: () => ({}) };

export const PROJECT_LOCALIZED = ['title', 'summary', 'description'];

const projectSchema = new Schema(
  {
    slug: { type: String, unique: true, sparse: true, index: true },
    title: L,
    summary: L,
    description: L,
    category: { type: String, trim: true, default: 'web' }, // web, embedded, mobile, ...
    techStack: { type: [String], default: [] },
    thumbnail: String,
    images: { type: [String], default: [] },
    videoUrl: String,
    liveUrl: String,
    githubUrl: String,
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false }
);

projectSchema.pre('validate', async function () {
  if (this.slug) return;
  const base = slugify(this.title?.en || Object.values(this.title || {})[0]) || 'project';
  let slug = base;
  while (await this.constructor.exists({ slug, _id: { $ne: this._id } })) {
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  this.slug = slug;
});

export default mongoose.model('Project', projectSchema);
