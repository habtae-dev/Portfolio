import Profile, { PROFILE_LOCALIZED } from '../models/Profile.js';
import Project, { PROJECT_LOCALIZED } from '../models/Project.js';
import Skill, { SKILL_LOCALIZED } from '../models/Skill.js';
import Experience, { EXPERIENCE_LOCALIZED } from '../models/Experience.js';
import Message from '../models/Message.js';
import LocaleConfig from '../models/LocaleConfig.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { collectLocalized, flatten, isEmpty } from '../utils/i18n.js';

const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);

export const getDashboard = asyncHandler(async (req, res) => {
  const [profile, projects, skills, experience, cfgDoc] = await Promise.all([
    Profile.findOne({ key: 'singleton' }).lean(),
    Project.find().lean(),
    Skill.find().lean(),
    Experience.find().lean(),
    LocaleConfig.getSingleton(),
  ]);
  const cfg = cfgDoc.toObject({ flattenMaps: true });
  const def = cfg.defaultLocale;
  const enabled = cfg.locales.filter((l) => l.enabled);

  // CMS content: a field "counts" when the default language has text for it
  const sources = [
    [profile ? [profile] : [], PROFILE_LOCALIZED],
    [projects, PROJECT_LOCALIZED],
    [skills, SKILL_LOCALIZED],
    [experience, EXPERIENCE_LOCALIZED],
  ];
  const values = sources.flatMap(([docs, paths]) =>
    docs.flatMap((d) => paths.flatMap((p) => collectLocalized(d, p))).filter((v) => v && !isEmpty(v[def])));

  const defKeys = Object.keys(flatten(cfg.translations?.[def]));
  const completeness = enabled.map((l) => {
    const filled = values.filter((v) => !isEmpty(v[l.code])).length;
    const uiFilled = defKeys.filter((k) => !isEmpty(flatten(cfg.translations?.[l.code])[k])).length;
    return {
      code: l.code,
      nativeName: l.nativeName,
      isDefault: l.code === def,
      content: { filled, total: values.length, percent: pct(filled, values.length) },
      ui: { filled: uiFilled, total: defKeys.length, percent: pct(uiFilled, defKeys.length) },
    };
  });

  const [unread, total, recent] = await Promise.all([
    Message.countDocuments({ read: false }),
    Message.countDocuments(),
    Message.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  res.json({
    success: true,
    data: {
      counts: {
        projects: projects.length,
        featuredProjects: projects.filter((p) => p.featured).length,
        publishedProjects: projects.filter((p) => p.published).length,
        skills: skills.length,
        experience: experience.length,
        messages: total,
        unreadMessages: unread,
        languages: enabled.length,
      },
      defaultLocale: def,
      completeness,
      recentMessages: recent,
    },
  });
});
