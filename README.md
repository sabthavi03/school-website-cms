# Kondavil Hindu College — Institutional Portal & Staff CMS

Official web portal and custom content management system built for **Kondavil Hindu College (கோண்டாவில் இந்துக் கல்லூரி)**, founded in 1878 in Jaffna, Sri Lanka. The project combines a responsive, bilingual public college website with an intuitive, role-based Staff CMS so teachers and school administrators can publish notices, manage photo albums, and update school data directly from the browser without touching code.

---

## Key Features

- **Bilingual Experience (`தமிழ்` / `English`):** Instant client-side language switching across navigation menus, institutional history, academic performance charts, administration directories, notices, and campus life sections.
- **Public Institutional Portal:**
  - Heritage & mission showcase with interactive animated statistics and historical milestones.
  - Academic performance insights (G.C.E. A/L, G.C.E. O/L, and School Quality Indicators) with scroll-triggered visualizations.
  - Administration & faculty directory, student leadership & Code of Conduct, co-curricular clubs & student parliament, filterable photo gallery with lightbox viewer, searchable site-wide navigation (`Ctrl/Cmd + K`), and official notice board.
  - Responsive mobile-first layout with persisted light and dark theme support, SEO metadata, `sitemap.xml`, and `robots.txt`.
- **Role-Based Staff CMS (`/cms`):**
  - Authenticated Google sign-in backed by Firebase Authentication and hardened Cloud Firestore security rules (`firestore.rules`).
  - Streamlined editing panels tailored for non-technical teachers (homepage hero photo, statistics & exam pass-rate tables, subpage hero banners, student code of conduct, slideshow, notices, photo albums, staff directory, historical milestones, clubs, and authorized teacher access management).
- **Media Pipeline & Graceful Portfolio Mode:**
  - Signed image upload, cropping, and asset cleanup pipeline via Cloudinary and server-side signature verification (`server.ts` / Cloudflare Pages Functions in `functions/`).
  - Automatic detection of unconfigured placeholder credentials so the entire public site, bilingual switcher, theme toggle, search, and UI views run out-of-the-box in local preview mode using built-in school content.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Motion
- **Backend & Auth:** Firebase Authentication, Cloud Firestore, Express (`server.ts`), Cloudflare Pages Functions (`functions/`)
- **Media Management:** Cloudinary (signed uploads & asset lifecycle management)
- **SEO & Quality:** ESLint (`@firebase/eslint-plugin-security-rules`), Schema.org JSON-LD, XML Sitemap, Robots configuration

---

## Project Structure

```text
.
├── src/
│   ├── assets/          # Bundled institutional crests, portraits, and campus photos
│   ├── components/      # Modular UI sections, layout chrome, charts, lightbox, and CMS panels
│   ├── context/         # Bilingual/theme preferences & Firestore content provider
│   ├── data/            # Built-in fallback school data (Tamil & English)
│   ├── hooks/           # Custom scroll-reveal and UI hooks
│   ├── lib/             # Firebase initialization with placeholder credential guard
│   ├── pages/           # Public routes and Staff CMS page
│   ├── types/           # Shared TypeScript interfaces
│   └── utils/           # Search indexing, Cloudinary upload helpers, asset resolvers
├── functions/           # Cloudflare Pages Functions API routes (/api/cloudinary/*, /api/health)
├── public/              # Static favicons, robots.txt, and sitemap.xml
├── firestore.rules      # Role-based Cloud Firestore security rules & schema validation
├── firebase-blueprint.json
├── firebase-applet-config.json
├── server.ts            # Local/Node Express + Vite dev/production server
└── .env.example         # Documented environment variable template
```

---

## Local Setup & Configuration

### 1. Install Dependencies

```bash
npm install
# or
bun install
```

### 2. Run Immediately in Portfolio Preview Mode

The repository ships with built-in institutional data and placeholder configuration in `firebase-applet-config.json`. You can launch the app right away with zero external credentials:

```bash
npm run dev
```

Visit `http://localhost:3000` to explore the public website, bilingual toggle, light/dark mode, search, galleries, notices, and the `/cms` sign-in view.

### 3. Connect Live Firebase & Cloudinary Services (Optional)

To enable live Firestore persistence, Google teacher sign-in, and Cloudinary media uploads locally or in deployment:

1. Copy `.env.example` to `.env` (`.env*` files are excluded by `.gitignore`):
   ```bash
   cp .env.example .env
   ```
2. Populate your Firebase Web App credentials (`VITE_FIREBASE_*`, `VITE_FIRESTORE_DATABASE_ID`), owner admin email (`VITE_OWNER_ADMIN_EMAIL` / `OWNER_ADMIN_EMAIL`), public contact defaults (`VITE_CONTACT_PHONE`, `VITE_CONTACT_EMAIL`), and Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_UPLOAD_FOLDER`) in `.env`.
3. Before deploying `firestore.rules` to your Firebase project, replace `admin@example.com` in `firestore.rules` with your designated administrator email address.
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

---

## Security & Privacy Note

All live API keys, Firebase project/app identifiers, Cloudinary credentials, private contact details, and administrator emails have been abstracted into environment variables (`.env.example`) or replaced with safe placeholders in tracked configuration files (`firebase-applet-config.json`, `firestore.rules`) for safe public portfolio hosting.
