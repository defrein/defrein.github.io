---
title: "DeffRenn — Content Publishing Platform"
subtitle: "A home for stories and the people who publish them."
summary: "A Laravel publishing platform that pairs an editorial reading experience, with light and dark themes and a sticky table of contents, with a Filament workspace for editing, moderation, and publishing analytics."
order: 9
categories: ["web"]
label: "PUBLISHING PLATFORM + CONTENT OPERATIONS"
color: "cyan-soft"
technologies: ["PHP", "Laravel 12", "Filament 3", "Livewire", "Tailwind CSS", "MySQL"]
isPhoto: false
draft: false
images:
  - src: "images/projects/showcase/deffrenn-home.webp"
    alt: "DeffRenn homepage in the light theme with a search-led hero, an editor's pick feature, and article cards."
    caption: "Redesigned public homepage with demonstration articles and illustrative cover photography."
  - src: "images/projects/showcase/deffrenn-article.webp"
    alt: "DeffRenn article page in the dark theme with a wide reading column, code blocks, and a sticky table of contents."
    caption: "Article view in the dark theme with a sticky “On this page” table of contents."
  - src: "images/projects/showcase/deffrenn-admin.webp"
    alt: "DeffRenn Filament dashboard with a welcome banner, publishing statistics with sparklines, and charts."
    caption: "Administration dashboard using the repository seed data."
  - src: "images/projects/showcase/deffrenn-admin-editor.webp"
    alt: "DeffRenn post editor with the rich-text content on the left and publishing settings, cover image, and tags on the right."
    caption: "Post editor with status, category, featured toggle, cover image preview, and tags."
---

## The idea

DeffRenn combines a public reading experience with the tools for the people running a publication. Readers get a calm, fast place to find and follow articles; editors and writers get one workspace to draft, review, publish, and moderate. The visual identity, a serif “DR” monogram in the spirit of a classic newsletter masthead, ties both sides together.

## The implementation

- A search-led homepage, a filterable article listing (search, category, and sort), category pages, and article pages with a reading-progress bar, author profile, related articles, and a sticky table of contents that follows the reader's position.
- Light and dark themes with a restrained frosted-glass surface style and Poppins typography.
- A Filament dashboard with publishing statistics and sparklines, charts for weekly publishing activity and readers by category, a latest-posts table, and a moderation queue with approve and reject actions.
- Filament resources for posts, categories, comments, and users, including status tabs with counts, bulk publishing, review badges in the navigation, and a two-column post editor.
- Role and permission management for publishing access: writers see only their own posts and statistics.
- Livewire components for comments with author replies, likes, and view tracking.
- A cache service and cache maintenance commands for article lists and related application data.

## The preview

The captures show a local installation running the repository's seeders: thirteen demonstration articles, fictional authors and readers, and sample comments, on a local SQLite database. Article covers and portraits are Unsplash photographs referenced by the seed data to illustrate demonstration content. The screenshots are from the `feat/admin-panel` branch (commit `81bf018`, 2 December 2026). The source repository is private. Framework details follow the inspected source and dependency manifest, which uses Laravel 12.
