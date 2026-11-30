# New Leaf Interiors – Phase 1 Website

A complete, premium, production-quality public website for **New Leaf Interiors**, a bespoke interior design studio based in Kochi, Kerala.

- **Founder & Principal**: Manu Augustine
- **Studio Address**: 14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002, India
- **Phone & WhatsApp**: +91 79077 22132
- **Instagram**: [https://www.instagram.com/newleaf_interiors43/](https://www.instagram.com/newleaf_interiors43/)
- **Website Domain**: [https://newleaf-interior.in/](https://newleaf-interior.in/)
- **Studio Hours**: Monday–Saturday: 10 AM–6 PM | Sunday: Closed

---

## 1. Architecture Overview

This project is built as a clean, separated monorepo:

```
NewLeaf/
├── client/                     # Next.js 14 App Router Frontend
│   ├── src/
│   │   ├── app/                # App Router pages and layouts
│   │   │   ├── (public pages)  # Home, About, Services, Projects, Gallery, Contact, Privacy
│   │   │   ├── layout.tsx      # Root layout (fonts, header, footer, floating CTAs)
│   │   │   ├── sitemap.ts      # Dynamic SEO sitemap
│   │   │   └── robots.ts       # Robots.txt
│   │   ├── components/         # Modular UI components
│   │   │   ├── layout/         # Header, Footer, FloatingActionButtons
│   │   │   ├── home/           # All 10 homepage editorial sections
│   │   │   ├── services/       # Service cards & dynamic portfolio aggregation
│   │   │   ├── projects/       # Project cards, filters, dynamic room sections
│   │   │   ├── gallery/        # Room category cards, aggregated image grids
│   │   │   ├── contact/        # ContactForm, ContactInfoCard, MapEmbed
│   │   │   └── shared/         # SectionHeading, LightboxModal
│   │   ├── lib/                # Constants, utils, clsx/tailwind-merge
│   │   ├── services/           # Axios API client methods
│   │   └── types/              # Comprehensive TypeScript interfaces
│   ├── tailwind.config.ts      # Custom warm ivory, cream & terracotta palette
│   └── package.json
│
├── server/                     # Express.js & TypeScript Backend API
│   ├── src/
│   │   ├── config/             # DB connection, Cloudinary, Env validation
│   │   ├── middleware/         # Error handling, Zod validation, Rate limiting
│   │   ├── modules/            # Domain-driven modules
│   │   │   ├── projects/       # Projects model, controller, routes
│   │   │   ├── projectRooms/   # Dynamic room collections model, controller
│   │   │   ├── roomTypes/      # Global room categories (Kitchen, Living, etc.)
│   │   │   ├── services/       # Services model, controller, auto-portfolio aggregator
│   │   │   ├── media/          # Cloudinary media schema with service tags
│   │   │   ├── gallery/        # Aggregated room image queries
│   │   │   ├── enquiries/      # Customer enquiry submission & reference generator
│   │   │   ├── settings/       # Public business settings
│   │   │   └── comparisons/    # Foundation schema for future Before & After
│   │   ├── utils/              # Seed data script, Reference number generator
│   │   ├── app.ts              # Express configuration, Helmet, CORS, Rate limits
│   │   └── server.ts           # Server bootstrap & MongoDB connection
│   ├── tsconfig.json
│   └── package.json
│
├── infrastructure/             # Deployment & Docker configurations
│   ├── Dockerfile.server       # Multi-stage production container for API
│   ├── Dockerfile.client       # Multi-stage production container for Next.js
│   ├── nginx.conf              # Reverse proxy configuration
│   └── mongo-init.js           # Database initialization script
│
├── docker-compose.yml          # Local container orchestration
└── README.md
```

---

## 2. Technology Stack

### Frontend

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom editorial brand colors
- **Typography**: Playfair Display (Serif headings) & Plus Jakarta Sans (Modern body)
- **Icons**: Lucide React
- **Forms & Validation**: React Hook Form, Zod
- **API Client**: Axios

### Backend

- **Runtime**: Node.js (v20+)
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Media**: Cloudinary SDK
- **Security**: Helmet, CORS allowlist, Express Rate Limit, Zod request validation

---

## 3. Brand Identity & Color Palette

- **Warm Ivory**: `#F8F5EF` (Dominant page canvas)
- **Cream**: `#F1EADF` (Secondary backgrounds, cards, borders)
- **Charcoal**: `#24211E` (Headings, primary buttons, high-contrast dark sections)
- **Dark Brown**: `#33251D` (Process & approach backgrounds)
- **Muted Taupe**: `#8A7B6D` (Subtitles and secondary body copy)
- **Terracotta**: `#A95732` (Accents, badges, active indicators, CTAs)
- **White**: `#FFFFFF` (Surface cards and contrast panels)

---

## 4. Key Phase 1 Features

1. **Editorial Homepage**:
   - Hero section with verified tagline: _"Spaces Designed Around Your Life."_
   - Studio philosophy & context-specific Kerala space planning pillars.
   - About New Leaf Interiors and Founder Manu Augustine.
   - Dynamic featured services and featured projects from MongoDB.
   - 5-step structured design approach narrative.
   - Room gallery preview by category.
   - Consultation CTA with direct call, WhatsApp, and form triggers.
   - Google Reviews section placeholder (explicitly non-fabricated).
   - On-site Reels placeholder with direct Instagram link.

2. **Automatic Service Portfolio Aggregation**:
   - Service pages automatically query and collect photographs from published project room collections that match the service category.
   - Projects lacking that specific room category are strictly excluded.
   - Every photograph retains its project citation, location, and fullscreen lightbox view.

3. **Dynamic Project Rooms**:
   - Each project has its own authentic room structure (no rigid room templates).
   - Public title configurability (`showOwnerName: true` displays _"Rahul Thomas Residence"_; `showOwnerName: false` displays _"Contemporary Waterfront Villa - Aluva"_).
   - High-resolution fullscreen lightbox with caption display and keyboard navigation.

4. **Curated Room Galleries**:
   - Overview landing of room categories (Modular Kitchen, Living Room, Bedroom, Wardrobe, TV Unit, Dining).
   - Deep room gallery (`/gallery/[roomSlug]`) aggregating images across all published Kochi projects.

5. **Customer Enquiry Workflow**:
   - Interactive validated contact form.
   - Enquiries are persisted to MongoDB _first_ before any external notifications.
   - Generates a unique customer reference code: `NLI-YYYYMMDD-XXXX`.
   - Embedded Google Maps directions to the Nazareth studio.

6. **SEO & Structured Data**:
   - Local SEO targeting Kochi and Kerala.
   - Schema.org `LocalBusiness` JSON-LD on root layout.
   - Dynamic sitemap (`/sitemap.xml`) and robots.txt (`/robots.txt`).

---

## 5. Environment Variables

### Backend (`server/.env`)

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:3000
ADMIN_ORIGIN=http://localhost:3001
MONGODB_URI=mongodb://localhost:27017/newleaf_interiors
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Frontend (`client/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SITE_URL=https://newleaf-interior.in
NEXT_PUBLIC_GOOGLE_MAPS_URL=https://maps.google.com/?q=14/1284,+Augustus+Cyril+Line,+Nazareth,+Kochi,+Kerala+682002
```

---

## 6. Getting Started

### Local Development

1. **Install Dependencies**:

   ```bash
   npm install
   ```

2. **Seed the Database with Curated Kochi Projects**:

   ```bash
   npm run seed --prefix server
   ```

3. **Run Backend API Server**:

   ```bash
   npm run dev:server
   # Runs on http://localhost:5000
   ```

4. **Run Next.js Client**:
   ```bash
   npm run dev:client
   # Runs on http://localhost:3000
   ```

### Docker Deployment

To launch MongoDB, backend API, and frontend client together:

```bash
docker-compose up --build -d
```

Access the website at `http://localhost:3000` and API at `http://localhost:5000/api/v1/health`.
