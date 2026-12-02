# DeffRenn screenshot refresh

Four browser captures replace the earlier two. They show the redesigned DeffRenn from `defrein/DeffRenn` branch `feat/admin-panel`, commit `81bf018` (2 December 2026): the light homepage, an article in the dark theme with the sticky table of contents, the Filament dashboard, and the post editor. The source repository is private.

## How they were captured

- The app ran locally (`php artisan serve`) against a freshly migrated SQLite database populated by the repository seeders: 13 articles, fictional authors and readers, sample comments, and three pending comments for the moderation queue.
- Captures were taken with Playwright driving the installed Google Chrome, headless, at a 1440 × 1000 viewport with a device scale factor of 1. The homepage and dashboard use the light colour scheme; the article uses the dark scheme. For each page the script waited for network idle, web fonts, and every image near the viewport to decode, and the dashboard additionally waited for its charts to render. The runs reported no page errors or failed requests, apart from one cancelled Livewire request while navigating away, which is expected.
- Images are encoded as WebP at quality 90 in `wave/public/images/projects/showcase/`. The article capture is scrolled 525 px so the reading column and the table of contents fill the frame. No interface was edited or reconstructed.
- `bb browser-automation` has no runtime for Windows, so Playwright was used directly; the capture script stays outside this repository.

## Content notes

Article covers and author portraits are Unsplash photographs referenced by the seed data. They illustrate demonstration content and are not real customers or published articles. The dashboard figures (views, likes, comment counts) are seeded values.
