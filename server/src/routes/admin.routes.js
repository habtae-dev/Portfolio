import { Router } from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validateId.js';
import { uploadSingle } from '../middleware/upload.js';
import { createCrud } from '../controllers/crud.js';
import { getDashboard } from '../controllers/dashboard.controller.js';
import { getProfileAdmin, updateProfile } from '../controllers/profile.controller.js';
import { handleUpload } from '../controllers/upload.controller.js';
import * as msg from '../controllers/message.controller.js';
import * as loc from '../controllers/locale.controller.js';
import Project, { PROJECT_LOCALIZED } from '../models/Project.js';
import Skill, { SKILL_LOCALIZED } from '../models/Skill.js';
import Experience, { EXPERIENCE_LOCALIZED } from '../models/Experience.js';

const admin = Router();
admin.use(protect, adminOnly);
admin.param('id', validateObjectId);

admin.get('/dashboard', getDashboard);
admin.post('/upload', uploadSingle, handleUpload);

// Profile (singleton)
admin.route('/profile').get(getProfileAdmin).put(updateProfile);

// CRUD resources
function crudRouter(c, extras) {
  const r = Router();
  r.param('id', validateObjectId);
  r.get('/', c.list);
  r.post('/', c.create);
  r.put('/reorder', c.reorder); // must precede /:id
  extras?.(r, c);
  r.get('/:id', c.get);
  r.put('/:id', c.update);
  r.delete('/:id', c.remove);
  return r;
}

const projects = createCrud(Project, { localized: PROJECT_LOCALIZED, name: 'Project' });
const skills = createCrud(Skill, { localized: SKILL_LOCALIZED, sort: { category: 1, order: 1 }, name: 'Skill' });
const experience = createCrud(Experience, { localized: EXPERIENCE_LOCALIZED, sort: { startDate: -1, order: 1 }, name: 'Experience entry' });

admin.use('/projects', crudRouter(projects, (r, c) => {
  r.patch('/:id/featured', c.toggle('featured'));
  r.patch('/:id/published', c.toggle('published'));
}));
admin.use('/skills', crudRouter(skills));
admin.use('/experience', crudRouter(experience));

// Messages
admin.get('/messages', msg.listMessages);
admin.patch('/messages/read-all', msg.markAllRead);
admin.patch('/messages/:id/read', msg.setRead);
admin.delete('/messages/:id', msg.deleteMessage);

// Locales
admin.get('/locales', loc.getConfig);
admin.put('/locales', loc.updateConfig);
admin.post('/locales', loc.addLocale);
admin.get('/locales/translations', loc.getAllTranslations);
admin.put('/locales/translations/:code', loc.updateTranslations);
admin.delete('/locales/:code', loc.removeLocale);

export default admin;
