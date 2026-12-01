# 🌿 WildCraft Journal

A full-stack foraging journal built with **React 19**, **Vite**, and **Supabase**. Users sign up, log the wild plants and mushrooms they find (with photos, location, weather, and notes), and keep a private recipe collection for what they forage.

---

## 📸 Screenshots

### Existing Journal Entry Carousel
![Journal Entries](WildCraft_Journal/screenshots/journal_carousel_screenshot.png)

### Create Journal Entry
![Create Entry](WildCraft_Journal/screenshots/new_entry_screenshot.png)

### Edit Existing Journal Entry
![Edit Entry](WildCraft_Journal/screenshots/edit_entry_screenshot.png)

### Recipes Section
![Recipes](WildCraft_Journal/screenshots/recipes_screenshot.png)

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
cd WildCraft_Journal/WildCraft_Journal
npm install
```

The React app lives in the inner `WildCraft_Journal/` folder, so run all `npm` commands from there.

### 2. Set up Supabase

In your Supabase project, create the following:

**Tables** (each needs a `user_id` column that references `auth.users`, with RLS policies that limit rows to their owner):

| Table | Columns used by the app |
| --- | --- |
| `journal_entries` | `id`, `user_id`, `species_found`, `species_type`, `date`, `location_name`, `latitude`, `longitude`, `weather`, `notes`, `image_url`, `created_at` |
| `recipes` | `id`, `user_id`, `title`, `url`, `have_made`, `notes`, `created_at` |

**Storage bucket:** `journal-images`. It must be public, because the app shows photos by their public URL. Images are saved under `<user_id>/<timestamp>.<ext>`.

### 3. Add environment variables

Create a `.env` file in `WildCraft_Journal/` (it is already git-ignored):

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
WildCraft_Journal/src/
├── assets/            # icons, images, background textures
├── components/
│   ├── layout/        # Navbar, Footer, PageContainer, LeftColumnContent
│   ├── map/           # map components (in progress)
│   └── ui/            # Skeleton loaders, NotFoundPage
├── features/
│   ├── auth/          # login, signup, signout, ProtectedRoute
│   ├── journal/       # dashboard, create/edit pages, JournalCard, JournalForm
│   ├── recipes/       # recipes page, RecipeForm, recipeService
│   └── filler_content/# Weather + Facts widgets and their API services
├── lib/               # Supabase client, constants
├── styles/            # styles, layout, journal, recipes, filler_content, animations
└── utils/             # image preview, helpers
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
