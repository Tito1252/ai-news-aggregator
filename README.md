# AI News Aggregator

Real-time AI news from Reddit, OpenAI, HuggingFace & DeepMind with smart filtering and offline PWA support.

**[→ Live Demo](https://your-app.vercel.app)** | **[→ 60sec Video](https://youtu.be/your-video)**

![Home Screenshot](screenshots/home.png)

---

## What It Does

- Aggregates AI news from 4+ sources automatically (hourly updates)
- Filter by category, sentiment, and source
- Search across all articles with debouncing
- Save bookmarks (persists across sessions)
- Works offline as installable PWA
- Dark/light theme toggle

---

## Tech Stack

**Frontend:** React + TypeScript + Tailwind CSS + Vite + Service Worker  
**Backend:** Node.js + Express + TypeScript + Prisma + PostgreSQL  
**Deployment:** Vercel (frontend) + Railway (backend + database)

---

## Key Features

### 1. Multi-Source News Aggregation
Background job fetches from Reddit API, RSS feeds (OpenAI, HuggingFace, DeepMind), and NewsAPI every hour. Articles deduplicated by URL and stored in PostgreSQL.

### 2. Progressive Web App
- Installable on mobile/desktop
- Works offline via service worker caching
- Cache-first for assets, network-first for API calls
- localStorage fallback when offline

### 3. Advanced Filtering
- URL-based state management (shareable links)
- Debounced search (300ms) prevents API spam
- Combines category + sentiment + source filters
- Real-time result count updates

### 4. Smart UI/UX
- Glassmorphism design with backdrop blur
- Loading skeletons for perceived performance
- Optimistic updates (instant bookmark feedback)
- Mobile-first responsive design

---

## Architecture
```
React PWA (Vercel) ←→ Express API (Railway) ←→ PostgreSQL (Railway)
       ↓                      ↓
Service Worker          Background Jobs
(Offline Cache)         (News Fetcher)
       ↓                      ↓
  localStorage          External APIs
(Bookmarks/Theme)    (Reddit/RSS/NewsAPI)
```

**Data Flow:**
1. Background job fetches news hourly
2. OpenAI API generates summaries (optional)
3. Prisma upserts to PostgreSQL
4. React fetches via Express API
5. Service worker caches for offline access

---

## Quick Start
```bash
# Backend
cd BACKEND
npm install
echo "DATABASE_URL=postgresql://..." > .env
npx prisma migrate dev
npm run dev

# Frontend
cd FRONTEND
npm install
echo "VITE_API_URL=http://localhost:5050" > .env
npm run dev
```

Open `http://localhost:5173`

---

## Code Highlights

**News Aggregator** – Fetches from multiple sources in parallel:
```typescript
const sources = [fetchNewsAPI(), fetchReddit(), fetchRSS()];
const results = await Promise.allSettled(sources);
await prisma.article.upsert({ where: { url }, ...data });
```

**PWA Service Worker** – Smart caching strategy:
```javascript
self.addEventListener('fetch', (e) => {
  e.respondWith(
    e.request.url.includes('/api/')
      ? networkFirst(e.request)  // API: fresh data
      : cacheFirst(e.request)     // Assets: fast load
  );
});
```

**Optimistic Bookmarks** – Instant UI updates:
```typescript
const toggleBookmark = (id: string) => {
  setBookmarks(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
};
```

---

## Why This Project?

**Demonstrates:**
- Full-stack TypeScript architecture
- Real-time data aggregation from external APIs
- PWA implementation (rare in portfolios!)
- Modern React patterns (Context, custom hooks, optimistic UI)
- Production deployment with CI/CD
- Mobile-first responsive design

**Challenges Solved:**
- Service worker caching strategies
- URL state management for complex filters
- Offline-first architecture
- Background job scheduling

---

## Project Structure
```
BACKEND/
├── src/
│   ├── services/newsAggregator.ts    # Multi-source fetching
│   ├── services/aiSummarizer.ts      # OpenAI integration
│   ├── jobs/fetchNews.ts             # Hourly background job
│   └── controllers/                  # API routes
└── prisma/schema.prisma              # Database schema

FRONTEND/
├── src/
│   ├── components/features/ArticleCard.tsx
│   ├── hooks/useArticles.ts          # Data fetching
│   ├── context/BookmarkContext.tsx   # Global state
│   └── pages/Home.tsx                # Main view
└── public/sw.js                      # Service worker
```

---

## Deployment

**Live URLs:**
- Frontend: https://ai-news-aggregator.vercel.app
- Backend: https://ai-news-backend.railway.app/health

**Deploy your own:**
1. Push to GitHub
2. Connect Railway (backend) → Add PostgreSQL → Set env vars
3. Connect Vercel (frontend) → Set `VITE_API_URL`
4. Auto-deploys on git push

---

## Screenshots

| Home | Filters | PWA |
|------|---------|-----|
| ![](screenshots/home.png) | ![](screenshots/filters.png) | ![](screenshots/pwa.png) |

---

## Author

**Your Name**  
[GitHub](https://github.com/YOUR_USERNAME) · [LinkedIn](https://linkedin.com/in/your-profile) · [Portfolio](https://your-site.com)

---

## License

MIT © 2025

---

⭐ **Star this repo if you found it useful!**
