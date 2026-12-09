# Owner Guide — Managing Your Site

## Logging in

Go to `https://eltytherp.com/admin` and sign in with your email and password. If you registered a passkey, you'll be prompted to use it instead.

Sessions expire after 30 minutes of inactivity. You'll be redirected to login.

## Content types you can manage

| Type | Where in admin | Notes |
|---|---|---|
| Releases / Productions | Collections → Releases | Cover art, role, year, label, embeds, audio preview |
| Bio | Collections → Bio Content | Short bio, long bio, photo, timeline, awards |
| Press quotes | Collections → Press Quotes | Home page and EPK |
| EPK assets | Collections → EPK Assets | Uploaded PDFs, zips, logo packs |
| Legal pages | Collections → Pages | Privacy, terms — slugs `privacy` and `terms` |
| Contact inquiries | Collections → Inquiries | View, reply-status, CSV export |
| Newsletter subscribers | Collections → Subscribers | Sync status to Buttondown |
| Site settings | Collections → Site Settings | Nav, footer, socials, SEO defaults, theme colour |
| Users | Collections → Users | Add editors, change roles |
| Audit log | Collections → Audit Logs | Read-only change history |

## Publishing content

1. Create or edit a document.
2. Set status to **Draft** while working. Use the **Preview** button (top-right) to see it live before anyone else does.
3. When ready, change status to **Published** and click **Save**. The affected pages revalidate within seconds.
4. To schedule a release, set a date in the **Publish At** field and save as Draft. The cron job runs every 5 minutes and will flip it live at that time.

## Uploading media

- Drag an image or audio file into the **Media** collection.
- **Alt text is required** for all images before they can be used in published content.
- WebP and AVIF variants are generated automatically at 640 / 1080 / 1920 px widths.

## Managing inquiries

- New submissions arrive in **Collections → Inquiries**.
- Change status to **Replied** or **Archived** as you work through them.
- Click **Export CSV** (top of the list view) to download filtered inquiries.

## Editing site settings

Under **Collections → Site Settings**, you can change:

- **Site name and tagline** (shown in the header and browser tab)
- **Navigation items** (order matters — drag to reorder)
- **Social links**
- **Footer** blurb, copyright line, contact email
- **SEO defaults** (title and description used when pages don't set their own)
- **Theme accent colour** (hex value, e.g. `#7c3aed`)

Changes take effect on next page load after the site revalidates (a few seconds).

## Exporting a content backup

Go to **Collections → Site Settings**, scroll to the bottom, and click **Export Backup**. This downloads a JSON snapshot of all collections. Store it safely.

Neon (the production database) also has built-in point-in-time recovery.

## Adding a new user (editor)

1. Go to **Collections → Users → Create New**.
2. Set their email, a temporary password, and role **Editor**.
3. Tell them to sign in and change their password immediately.

Editors can create and publish content but cannot access Settings, Users, or the Audit Log.
