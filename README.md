# MERN 3D Portfolio (multilingual)

All three stages are in place: backend, public site, and the admin dashboard at `/admin`.

## Structure
```
portfolio/
├─ package.json              # root scripts (concurrently)
├─ server/
│  ├─ server.js
│  ├─ .env.example
│  ├─ uploads/{images,resumes}
│  └─ src/
│     ├─ config/db.js
│     ├─ models/      User, Profile, Project, Skill, Experience, Message, LocaleConfig
│     ├─ middleware/  auth, lang (locale resolution), upload (Multer), rateLimit, error, validateId
│     ├─ controllers/ public, auth, profile, crud (generic), message, locale, dashboard, upload
│     ├─ routes/      public, auth, admin
│     ├─ utils/       i18n (pick/localize/fallback), asyncHandler, slugify
│     └─ seed/seed.js
└─ client/                   # next stage
   ├─ index.html, vite.config.js, tailwind.config.js, postcss.config.js
   └─ src/
      ├─ main.jsx, App.jsx, index.css
      ├─ api/client.js            # Axios + auth + Accept-Language
      ├─ i18n/                    # i18next setup, locales/en.json, am.json, backend-merge
      ├─ context/                 # AuthContext, LocaleContext
      ├─ components/
      │  ├─ three/AmbientBackground3D.jsx
      │  ├─ ui/ExecutiveCursor.jsx, AnimatedPortrait.jsx, LanguageSwitcher.jsx, Navbar.jsx
      │  └─ sections/ Hero, About, Skills, Projects, Timeline, Contact
      └─ admin/  AdminApp, AdminLayout, ui.jsx (shared form parts)
         └─ pages/ Login, Dashboard, LocaleManager, ProfileEditor, ProjectsAdmin, SkillsAdmin, ExperienceAdmin, MessagesInbox
```

## Setup
```bash
cd portfolio
cp server/.env.example server/.env      # set JWT_SECRET, MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD
npm --prefix server install
npm --prefix server run seed            # idempotent; use `seed:fresh` to wipe and re-seed
npm --prefix server run dev             # API on https://portfolio-fo01.onrender.com
```
Then, from the repo root:
```bash
npm install                 # installs `concurrently`
npm --prefix client install
cp client/.env.example client/.env
npm run dev                 # API :5000 + site http://localhost:5173
```
Production: set `VITE_API_URL` and `VITE_ASSET_ORIGIN` in `client/.env` before `npm --prefix client run build`.

## How i18n works
- CMS text is stored per locale: `title: { en: '...', am: '...' }`.
- Public endpoints resolve the language from `?lang=` -> `Accept-Language` -> default locale, and return plain strings with fallback: requested -> default -> `en` -> first available.
- `GET /api/locales` lists enabled languages (with `dir` for RTL); `GET /api/translations/:lang` returns admin-edited UI dictionary overrides to merge into i18next.
- Add a language from the admin (or `POST /api/admin/locales`); RTL direction is auto-detected for ar, he, fa, ur, etc.

## API
**Public** (all accept `?lang=`)
| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | |
| GET | `/api/locales` | enabled languages + default |
| GET | `/api/translations/:lang` | UI dictionary overrides |
| GET | `/api/profile` | localized; includes `resumeUrl` for the language |
| GET | `/api/projects` | `category`, `tech` (comma list), `featured`, `q`; returns `meta` for filter chips |
| GET | `/api/projects/:idOrSlug` | |
| GET | `/api/skills` | `category` |
| GET | `/api/experience` | |
| POST | `/api/contact` | `{name,email,subject,message}`; stores visitor locale; rate-limited |

**Auth**: `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/password`

**Admin** (Bearer JWT, prefix `/api/admin`; raw multi-locale documents)
- `GET /dashboard`, `POST /upload` (multipart field `file`)
- `GET|PUT /profile`
- `/projects`, `/skills`, `/experience`: `GET /`, `POST /`, `PUT /reorder {ids}`, `GET|PUT|DELETE /:id`; projects also `PATCH /:id/featured`, `PATCH /:id/published`
- `GET /messages?read=&page=&limit=`, `PATCH /messages/:id/read`, `PATCH /messages/read-all`, `DELETE /messages/:id`
- `GET|PUT /locales`, `POST /locales`, `DELETE /locales/:code`, `GET /locales/translations`, `PUT /locales/translations/:code`

## Notes
- Seed content (name, projects, metrics, dates) and the placeholder email/links are samples: edit them in `/admin`.
- Uploads go to local disk (`/uploads/...`). For hosting without persistent disk, swap `middleware/upload.js` for Cloudinary storage.
- Never commit `server/.env`. Change the seed admin password after first login.
