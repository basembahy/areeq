# AREEQ Perfumes (عريق للعطور)

Luxury bilingual (English & Arabic) e-commerce storefront and admin management platform for **AREEQ Perfumes**, built with Next.js 14, Prisma, and SQLite, running on **port 4000**.

## Key Features

- **Editorial Storefront**: Obsidian & burnished-gold identity built around the Areeq crest, with category filtering, scent-note search, sorting, and server-side pagination.
- **Egyptian Payments & Concierge**: InstaPay accounts, Vodafone Cash wallets, Cash on Delivery, transfer receipt screenshot upload, and direct WhatsApp ordering — all dynamically editable from the Admin Console.
- **Social Links**: Pre-configured with Areeq's official Facebook and Instagram pages, editable anytime from Admin Settings.
- **Authentication**:
  - Customer sign-in with **Google OAuth 2.0** (CSRF state-protected) or email/password registration.
  - Dedicated **Admin Console** (`/admin/login` and `/admin`) with separate admin credentials plus one-click ability to promote any registered user (including Google users) to Admin or create new admin staff accounts.
- **SQLite Database & Secret Backup API**:
  - Single-file SQLite database managed by Prisma.
  - Protected atomic backup endpoint (`GET /api/admin/backup`) using SQLite `VACUUM INTO` for consistent hot snapshots.

## Quick Start (Port 4000)

```bash
cp .env.example .env
# Edit .env with strong secrets and your Google OAuth credentials

npm install
npm run db:setup
npm run build
npm run start
```

Open `http://localhost:4000` for the storefront and `http://localhost:4000/admin/login` for the Admin Console.

## Secret SQLite Backup API

Download a consistent point-in-time `.db` backup directly in any browser by passing `DB_BACKUP_SECRET` in the URL:

- Path URL: `http://localhost:4000/api/admin/backup/YOUR_DB_BACKUP_SECRET`
- Query URL: `http://localhost:4000/api/admin/backup?key=YOUR_DB_BACKUP_SECRET`
- Header (for scripts/cron):
  ```bash
  curl -H "x-backup-key: YOUR_DB_BACKUP_SECRET" \
    http://localhost:4000/api/admin/backup -o areeq-backup.db
  ```

Opening `/api/admin/backup` directly in a browser while signed in as `SUPER_ADMIN` starts the download immediately; otherwise it shows a clean backup-key prompt.
