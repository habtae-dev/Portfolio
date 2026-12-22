import mongoose from 'mongoose';
import Profile, { PROFILE_LOCALIZED } from '../models/Profile.js';
import Project, { PROJECT_LOCALIZED } from '../models/Project.js';
import Skill, { SKILL_LOCALIZED } from '../models/Skill.js';
import Experience, { EXPERIENCE_LOCALIZED } from '../models/Experience.js';
import Message from '../models/Message.js';
import { getLocaleConfig } from '../middleware/lang.js';
import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { localize, localizeMany, pick } from '../utils/i18n.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getLocales = asyncHandler(async (req, res) => {
  const cfg = await getLocaleConfig();
  res.json({
    success: true,
    defaultLocale: cfg.defaultLocale,
    current: req.lang,
    locales: cfg.locales.filter((l) => l.enabled),
  });
});

export const getTranslations = asyncHandler(async (req, res) => {
  const cfg = await getLocaleConfig();
  const code = req.params.lang.toLowerCase();
  const known = cfg.locales.some((l) => l.code === code && l.enabled);
  if (!known) throw new ApiError(404, 'Language not available');
  res.set('Cache-Control', 'public, max-age=60');
  res.json({ success: true, lang: code, translations: cfg.translations?.[code] || {} });
});

export const getProfile = asyncHandler(async (req, res) => {
  const doc = await Profile.findOne({ key: 'singleton' });
  if (!doc) throw new ApiError(404, 'Profile has not been set up yet. Run the seed script.');
  const data = localize(doc, PROFILE_LOCALIZED, req.lang, req.defaultLang);
  data.resumeUrl = pick(doc.resumes, req.lang, req.defaultLang) || null;
  delete data.resumes;
  delete data.key;
  res.json({ success: true, lang: req.lang, dir: req.dir, data });
});

export const getProjects = asyncHandler(async (req, res) => {
  const { category, tech, featured, q } = req.query;
  const filter = { published: true };
  if (category && category !== 'all') filter.category = String(category);
  if (tech) {
    const list = String(tech).split(',').map((t) => new RegExp(`^${escapeRegex(t.trim())}$`, 'i'));
    filter.techStack = { $in: list };
  }
  if (featured === 'true') filter.featured = true;

  const all = await Project.find({ published: true }).select('category techStack').lean();
  const docs = await Project.find(filter).sort({ order: 1, createdAt: -1 });
  let data = localizeMany(docs, PROJECT_LOCALIZED, req.lang, req.defaultLang);
  if (q) {
    const needle = String(q).toLowerCase();
    data = data.filter((p) => `${p.title} ${p.summary} ${p.techStack.join(' ')}`.toLowerCase().includes(needle));
  }
  res.json({
    success: true,
    lang: req.lang,
    count: data.length,
    meta: {
      categories: [...new Set(all.map((p) => p.category))].sort(),
      technologies: [...new Set(all.flatMap((p) => p.techStack))].sort(),
    },
    data,
  });
});

export const getProject = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const or = [{ slug: idOrSlug }];
  if (mongoose.isValidObjectId(idOrSlug)) or.push({ _id: idOrSlug });
  const doc = await Project.findOne({ published: true, $or: or });
  if (!doc) throw new ApiError(404, 'Project not found');
  res.json({ success: true, lang: req.lang, data: localize(doc, PROJECT_LOCALIZED, req.lang, req.defaultLang) });
});

export const getSkills = asyncHandler(async (req, res) => {
  const filter = req.query.category && req.query.category !== 'all' ? { category: String(req.query.category) } : {};
  const docs = await Skill.find(filter).sort({ category: 1, order: 1 });
  res.json({ success: true, lang: req.lang, data: localizeMany(docs, SKILL_LOCALIZED, req.lang, req.defaultLang) });
});

export const getExperience = asyncHandler(async (req, res) => {
  const docs = await Experience.find().sort({ startDate: -1, order: 1 });
  res.json({ success: true, lang: req.lang, data: localizeMany(docs, EXPERIENCE_LOCALIZED, req.lang, req.defaultLang) });
});

export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject = '', message, website } = req.body || {};
  if (website) return res.status(201).json({ success: true }); // honeypot: pretend success
  if (!name?.trim() || !message?.trim()) throw new ApiError(400, 'Name and message are required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) throw new ApiError(400, 'A valid email is required');
  if (message.length > 5000) throw new ApiError(400, 'Message is too long');
  await Message.create({
    name, email, subject, body: message, locale: req.lang, ip: req.ip,
  });
  res.status(201).json({ success: true, lang: req.lang });
});
