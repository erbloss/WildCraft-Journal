# 🌿 WildCraft Journal

A full-stack foraging journal built with **React 19**, **Vite**, and **Supabase**. Users sign up, log the wild plants and mushrooms they find (with photos, location, weather, and notes), and keep a private recipe collection for what they forage.

**🔗 Live demo:** [wildcraft-journal.vercel.app](https://wildcraft-journal.vercel.app)

**Try it with the demo account:**

| Email | Password |
| --- | --- |
| `sample@sample.com` | `Sample00!` |

---

## 📸 Screenshots

### Home/Welcoming Page
![Home Page](screenshots/ss_Home.png)

### My Journal 
![Journal Entry Dashboard](screenshots/ss_MyJournal.png)

### Create Journal Entry
![Create New Entry](screenshots/ss_NewEntry.png)

### Edit Entry Display Card
![View/Edit Entry](screenshots/ss_ViewEdit.png)

---

## ✨ Features

### Foraging journal
- Create, view, edit, and delete journal entries
- Each entry records species, species type, date found, location name, latitude/longitude, weather, notes, and a photo
- Species autocomplete for commonly foraged plants and mushrooms, with an "Other" option for custom species
- Photo upload with a live preview, stored in Supabase Storage (a placeholder image is used when no photo is added)
- Dashboard of journal cards in a horizontally scrolling row, sortable by date found, date added, name (A–Z), or species type
- Long notes are truncated on the card and revealed in full on hover or keyboard focus

### Recipes
- Save recipes with a title, link, notes, and a "have made" checkbox
- Recipes are listed in a table with delete support
- The "add recipe" form folds away into a collapsible section

### Sidebar content
- **Today's Forecast:** enter a zip code or city to see the sky conditions, high/low, humidity, and wind
- **Nature Fact of the Day:** a featured species with its photo, common name, and scientific name

### Accounts & security
- Sign up, log in, and log out with Supabase Auth
- Journal and recipe pages are behind a protected route
- Row Level Security (RLS) means each user can only read and change their own data

### UI
- Responsive layout with a hamburger menu and smaller cards on narrow screens
- Skeleton placeholders while data loads, and fade-in animations (turned off for users who prefer reduced motion)

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| UI | React 19, JavaScript (ES modules), CSS3 |
| Routing | React Router 7 |
| Build tooling | Vite 8, ESLint |
| Auth | Supabase Auth |
| Database | Supabase (PostgreSQL) with Row Level Security |
| File storage | Supabase Storage |
| Weather data | [Open-Meteo](https://open-meteo.com/) geocoding + forecast APIs (free, no key) |
| Nature facts | [iNaturalist API](https://api.inaturalist.org/v1/docs/) (free, no key) |

---

## 🚀 Getting Started

### Requirements
- **Node.js 20.19+ or 22.12+** (required by Vite 8)
- **npm**
- A free **[Supabase](https://supabase.com/)** project

### 1. Clone and install

```bash
git clone https://github.com/erbloss/WildCraft_Journal.git
cd WildCraft_Journal
npm install
```

### 2. Set up Supabase

In your Supabase project, create the following:

**Tables** (every table has RLS turned on, with policies that limit each row to its owner):

| Table | Columns used by the app | Owner column |
| --- | --- | --- |
| `journal_entries` | `id`, `user_id`, `species_found`, `species_type`, `date`, `location_name`, `latitude`, `longitude`, `weather`, `notes`, `image_url`, `image_urls` (text[]), `created_at` | `user_id` → `auth.users.id` |
| `recipes` | `id`, `user_id`, `title`, `url`, `have_made`, `notes`, `created_at` | `user_id` → `auth.users.id` |
| `users` | `id`, `first_name`, `last_name`, `birthday` (date), `profile_pic` (public image URL), `updated_at` | `id` → `auth.users.id` |

The `users` table holds each account's profile and has at most one row per user. Its primary key, `id`, is the auth user's id. The app creates the row with an upsert, either at sign-up or the first time the profile is opened, using any name given at sign-up. Its RLS policies need to let a user **select**, **insert**, and **update** only the row where `id = auth.uid()`.

**Storage bucket:** `journal-images`. It must be public, because the app shows photos by their public URL. Files are saved per user:
- Journal photos: `<user_id>/<timestamp>.<ext>`
- Profile pictures: `<user_id>/profile/<timestamp>-<uuid>.<ext>`

**Account deletion function:** run [`supabase/delete_user.sql`](supabase/delete_user.sql) once in the Supabase SQL Editor. It creates the `delete_user()` function behind **Settings → Security → Delete account**. The function removes the caller's journal entries, recipes, `users` row, and auth account. It only ever acts on the signed-in user who calls it.

### 3. Add environment variables

Create a `.env` file in the project root (it is already git-ignored):

```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

Both values are under **Project Settings → API** in Supabase. The weather and fact APIs don't need keys.

### 4. Run it

```bash
npm run dev
```

Then open the local URL that Vite prints (usually http://localhost:5173).

### Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

---

## 📂 Project Structure

```text
supabase/
└── delete_user.sql        # account-deletion database function (run once in the SQL Editor)

src/
├── main.jsx               # router setup, theme applied before first render
├── assets/
│   ├── data/              # species list for the autocomplete
│   ├── icons/             # weather and UI icons
│   ├── images/            # logo, leaf placeholder, dividers
│   └── textures/          # background textures
├── components/
│   ├── layout/            # Navbar, Header, Footer, PageContainer (collapsible left column), LeftColumnContent
│   ├── map/               # map components (in progress)
│   └── ui/                # Feedback (toasts + confirm dialog), ImageCarousel, Skeleton, NotFoundPage
├── features/
│   ├── HomePage.jsx       # landing page
│   ├── auth/              # Login, Signup, Signout pages, ProtectedRoute, authService
│   ├── journal/
│   │   ├── components/    # JournalCard, JournalForm, EntryFilterMenu, InputPredictor, SpeciesTypeDrowpdown
│   │   ├── DashboardPage.jsx     # entry grid with search, filter, and sort toolbar
│   │   ├── CreateEntryPage.jsx
│   │   ├── EditEntryPage.jsx     # entry detail card with edit / delete
│   │   ├── entryFilters.js
│   │   └── journalService.js
│   ├── recipes/           # Recipes page, RecipeForm, recipeService
│   ├── settings/          # Settings page: Profile, Mode (light/dark), Security; settingsService, theme
│   └── filler_content/    # Weather + Facts sidebar widgets and their API services
├── lib/                   # Supabase client, constants
├── styles/                # styles (global + design tokens), layout, auth, home, journal, recipes,
│                          # settings, feedback, filler_content, animations
└── utils/                 # image upload preview, entry image helpers, map helpers
```

---

## 🗺 Future Improvements

- Interactive map of discoveries
- Search and filter journal entries
- Favorite species
- Offline support
- AI-assisted species suggestions
- Export journal as PDF

---

## What I Learned

This project strengthened my experience with:

- Building component-based React applications organized by feature
- React Router navigation and protected routes
- React hooks and state management
- Supabase Authentication, PostgreSQL, and Row Level Security
- File uploads with Supabase Storage
- Integrating third-party REST APIs (Open-Meteo, iNaturalist)
- Responsive UI design, loading states, and accessibility

---

## Author
**Ryan Bloss**
GitHub: https://github.com/erbloss
