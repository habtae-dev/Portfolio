import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Message from '../models/Message.js';
import LocaleConfig from '../models/LocaleConfig.js';

const FRESH = process.argv.includes('--fresh');
const same = (s) => ({ en: s, am: s }); // proper nouns / tech names

const profile = {
  name: { en: 'Makbel Anagie', am: 'መክቤል አናጊ' }, // edit in /admin
  title: { en: 'Full-Stack MERN Developer & Embedded Systems Enthusiast', am: 'ፉል-ስታክ MERN ገንቢ እና የኢምበዴድ ሲስተምስ አፍቃሪ' },
  tagline: {
    en: 'I build fast, accessible web products and tinker with microcontrollers.',
    am: 'ፈጣን እና ተደራሽ የድር ምርቶችን እገነባለሁ፤ ከማይክሮ ኮንትሮለሮችም ጋር እሞክራለሁ።',
  },
  bio: {
    en: "I'm a full-stack developer who turns ideas into dependable web products, from React interfaces and Node.js APIs to C++ microcontroller prototypes. I work from Debre Tabor, Ethiopia, and care about clean code, accessibility, and software that works for people in every language.",
    am: 'እኔ ሀሳቦችን ወደ አስተማማኝ የድር ምርቶች የምቀይር ፉል-ስታክ ገንቢ ነኝ፤ ከReact በይነገጾች እና ከNode.js ኤፒአይዎች እስከ በC++ የተሰሩ የማይክሮ ኮንትሮለር ፕሮቶታይፖች ድረስ። ከደብረ ታቦር፣ ኢትዮጵያ እሰራለሁ፤ ንጹህ ኮድን፣ ተደራሽነትን እና በሁሉም ቋንቋ ለሰዎች የሚሰራ ሶፍትዌርን አከብራለሁ።',
  },
  aboutBio: {
    en: 'Beyond the browser, I enjoy wiring sensors and boards with Arduino, which keeps me close to how software meets the physical world. I like small, well-tested pieces that fit together cleanly.',
    am: 'ከአሳሹ ባሻገር፣ ሴንሰሮችን እና ቦርዶችን በArduino ማገናኘት ደስ ይለኛል፤ ይህም ሶፍትዌር ከአካላዊው ዓለም ጋር እንዴት እንደሚገናኝ እንድቀርብ ያደርገኛል። በንጽህና የሚገጣጠሙ ትናንሽ እና በደንብ የተፈተኑ ክፍሎችን እወዳለሁ።',
  },
  location: { en: 'Debre Tabor, Ethiopia', am: 'ደብረ ታቦር፣ ኢትዮጵያ' },
  availability: { en: 'Open to internships and freelance work', am: 'ለልምምድ እና ለፍሪላንስ ሥራ ክፍት ነኝ' },
  titles: [
    { en: 'Full-Stack MERN Developer', am: 'ፉል-ስታክ MERN ገንቢ' },
    { en: 'Embedded Systems Enthusiast', am: 'የኢምበዴድ ሲስተምስ አፍቃሪ' },
    { en: 'Detail-Oriented Builder', am: 'ለዝርዝር ትኩረት የሚሰጥ ገንቢ' },
  ],
  email: 'you@example.com',
  socials: { github: 'https://github.com/your-handle', linkedin: 'https://linkedin.com/in/your-handle' },
  portrait: { image: '', secondaryImage: '', alt: { en: 'Portrait', am: 'የግል ፎቶ' }, motionPreset: 'tilt-breathe' },
  resumes: {},
  metrics: [
    { label: { en: 'Projects built', am: 'የተሰሩ ፕሮጀክቶች' }, value: 10, suffix: '+' },
    { label: { en: 'Technologies', am: 'ቴክኖሎጂዎች' }, value: 12, suffix: '+' },
    { label: { en: 'Years coding', am: 'የኮዲንግ ዓመታት' }, value: 3, suffix: '+' },
  ],
  yearsExperience: 3,
};

const skills = [
  ['React', 'frontend', 90], ['Tailwind CSS', 'frontend', 88], ['Three.js', 'frontend', 60],
  ['Node.js', 'backend', 85], ['Express', 'backend', 85],
  ['MongoDB', 'database', 82], ['MySQL', 'database', 78],
  ['C++ (Arduino)', 'tools', 72], ['Git & GitHub', 'tools', 85],
].map(([n, category, proficiency], order) => ({ name: same(n), category, proficiency, order }));

const projects = [
  {
    title: { en: 'City Administration Portal', am: 'የከተማ አስተዳደር ፖርታል' },
    summary: { en: 'Admin and public portal for managing city services.', am: 'የከተማ አገልግሎቶችን ለማስተዳደር የአስተዳዳሪ እና የህዝብ ፖርታል።' },
    description: {
      en: 'A React + Express application with role-based admin tools, a relational data model, and a clean public-facing interface.',
      am: 'በReact እና Express የተሰራ መተግበሪያ፤ በሚና ላይ የተመሰረቱ የአስተዳዳሪ መሳሪያዎች፣ ግንኙነት ያለው የመረጃ ሞዴል እና ንጹህ የህዝብ በይነገጽ አለው።',
    },
    category: 'web', techStack: ['React', 'Node.js', 'Express', 'MySQL'], featured: true, order: 0,
  },
  {
    title: { en: 'Smart Plant Monitor', am: 'ብልህ የእፅዋት መቆጣጠሪያ' },
    summary: { en: 'Arduino-based soil and light monitoring.', am: 'በArduino የተመሰረተ የአፈር እና ብርሃን መከታተያ።' },
    description: {
      en: 'A C++ firmware project that reads soil moisture and light sensors and reports readings for simple, low-power monitoring.',
      am: 'የአፈር እርጥበት እና የብርሃን ሴንሰሮችን የሚያነብ እና ለቀላል እና አነስተኛ ኃይል ክትትል ንባቦችን የሚያሳይ የC++ ፊርምዌር ፕሮጀክት።',
    },
    category: 'embedded', techStack: ['C++', 'Arduino'], featured: true, order: 1,
  },
  {
    title: { en: 'Student Department Placement System', am: 'የተማሪ ክፍል ምደባ ስርዓት' },
    summary: { en: 'Decision-support tool for placing students in departments.', am: 'ተማሪዎችን በክፍል ለመመደብ የሚረዳ የውሳኔ ድጋፍ መሳሪያ።' },
    description: {
      en: 'A MERN-style system that ranks departments for students using a fuzzy multi-criteria decision model.',
      am: 'ለተማሪዎች ክፍሎችን በፉዚ ባለብዙ መስፈርት የውሳኔ ሞዴል የሚያደርደር የMERN ዓይነት ስርዓት።',
    },
    category: 'web', techStack: ['React', 'Node.js', 'MongoDB'], featured: false, order: 2,
  },
];

const experience = [
  {
    type: 'education',
    title: { en: 'Undergraduate Student', am: 'የመጀመሪያ ዲግሪ ተማሪ' },
    organization: same('Debre Tabor University'),
    location: { en: 'Debre Tabor, Ethiopia', am: 'ደብረ ታቦር፣ ኢትዮጵያ' },
    description: { en: 'Coursework and group projects alongside self-directed full-stack practice.', am: 'የኮርስ ሥራዎች እና የቡድን ፕሮጀክቶች ከራስ-መር የፉል-ስታክ ልምምድ ጋር።' },
    startDate: new Date('2023-10-01'), current: true, order: 0,
  },
  {
    type: 'milestone',
    title: { en: 'First full-stack MERN app shipped', am: 'የመጀመሪያው የፉል-ስታክ MERN መተግበሪያ ተለቀቀ' },
    organization: same('Personal project'),
    location: {},
    description: { en: 'Built and deployed an end-to-end application with auth and an admin panel.', am: 'ማረጋገጫ እና የአስተዳዳሪ ፓነል ያለው ከጫፍ እስከ ጫፍ መተግበሪያ ሰርቶ አሰማርቷል።' },
    startDate: new Date('2025-03-01'), endDate: new Date('2025-06-01'), order: 1,
  },
];

async function run() {
  await connectDB();

  if (FRESH) {
    await Promise.all([Profile, Project, Skill, Experience, Message, LocaleConfig, User].map((m) => m.deleteMany({})));
    console.log('Collections cleared (--fresh)');
  }

  await LocaleConfig.getSingleton();

  const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env');
  if (process.env.NODE_ENV === 'production' && password === 'ChangeMe!12345') throw new Error('Change the default ADMIN_PASSWORD before seeding production');
  if (!(await User.exists({ email }))) {
    await User.create({ name: process.env.ADMIN_NAME || 'Admin', email, password });
    console.log(`Admin created: ${email}`);
  } else console.log(`Admin exists: ${email} (unchanged)`);

  if (!(await Profile.exists({ key: 'singleton' }))) { await Profile.create({ key: 'singleton', ...profile }); console.log('Profile seeded'); }
  if (!(await Project.countDocuments())) { for (const p of projects) await Project.create(p); console.log(`${projects.length} projects seeded`); }
  if (!(await Skill.countDocuments())) { await Skill.insertMany(skills); console.log(`${skills.length} skills seeded`); }
  if (!(await Experience.countDocuments())) { await Experience.insertMany(experience); console.log(`${experience.length} experience entries seeded`); }

  console.log('Seed complete. Sign in at /admin, then replace the sample content and placeholder email/links.');
}

run()
  .catch((e) => { console.error('Seed failed:', e.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
