import { Router } from 'express';
import { resolveLang } from '../middleware/lang.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import * as c from '../controllers/public.controller.js';

const r = Router();
r.use(resolveLang);

r.get('/locales', c.getLocales);
r.get('/translations/:lang', c.getTranslations);
r.get('/profile', c.getProfile);
r.get('/projects', c.getProjects);
r.get('/projects/:idOrSlug', c.getProject);
r.get('/skills', c.getSkills);
r.get('/experience', c.getExperience);
r.post('/contact', contactLimiter, c.submitContact);

export default r;
