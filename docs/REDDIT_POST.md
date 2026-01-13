# r/selfhosted Post - Homelab Chronicle

## Post Title Options

**Option 1 (Recommended):**
> I built a timeline app to document my homelab journey - Homelab Chronicle

**Option 2:**
> Introducing Homelab Chronicle - a self-hosted timeline to track your infrastructure evolution

**Option 3:**
> After years of scattered notes, I built a proper timeline app for my homelab

---

## Post Body

### Short Version (for title + image post)

```
I built **Homelab Chronicle** - a self-hosted timeline app to document your homelab journey.

**Why?** I was tired of scattered notes, forgotten configs, and trying to remember "when did I set up that VPN again?"

**Features:**
- Immich-inspired vertical timeline grouped by year/month
- Rich text editor with code blocks and image attachments
- Automatic imports from GitHub commits, GitLab, Prometheus alerts, Watchtower updates, and Ansible playbooks
- Event templates for common tasks (new VM, network change, etc.)
- "On This Day" feature to see what you were doing a year ago
- Full-text search across all events
- SQLite database (single file, easy backups)

**Stack:** Next.js 14, TypeScript, Tailwind CSS, TipTap editor, Prisma + SQLite

**Deployment:** Docker one-liner, works great behind Traefik/Caddy

GitHub: https://github.com/herms14/homelab-chronicle

Would love feedback from the community!
```

### Long Version (for text post)

```
# Homelab Chronicle - A Timeline App for Your Infrastructure Journey

Hey r/selfhosted!

After years of documenting my homelab in scattered markdown files, Notion pages, and forgotten text files, I finally built something purpose-built: **Homelab Chronicle**.

## The Problem

Every homelabber knows the pain:
- "When did I migrate to that new VM?"
- "What was the fix for that DNS issue last year?"
- "Why did I set up this container again?"

I wanted something visual, searchable, and that could automatically capture changes from my infrastructure.

## The Solution

Chronicle is a timeline app inspired by Immich's beautiful photo timeline, but for infrastructure events. Events are grouped by year and month, making it easy to scroll through your homelab's history.

## Key Features

**Core:**
- Vertical timeline with year/month grouping
- Rich text editor (TipTap) with code blocks, images, formatting
- Categories: Infrastructure, Service, Milestone, Fix, Network, Storage
- Tags and full-text search
- Before/after image comparison

**Automations:**
- GitHub commit sync (cron or webhook)
- GitLab push webhooks
- Prometheus/Alertmanager alerts
- Watchtower container update notifications
- Ansible playbook callback plugin

**Advanced:**
- Event templates for common tasks
- Version history for events
- Event linking (related events, "fixed by", etc.)
- Infrastructure node tracking
- "On This Day" feature
- Stats dashboard
- Obsidian sync (two-way)

## Tech Stack

- **Frontend/Backend:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Editor:** TipTap
- **Database:** SQLite + Prisma ORM
- **Auth:** NextAuth.js (optional Authentik/OAuth)

## Deployment

```bash
# Clone and start
git clone https://github.com/herms14/homelab-chronicle.git
cd homelab-chronicle
cp .env.example .env
docker compose up -d

# Initialize database
docker exec homelab-chronicle npx prisma db push
```

Works great behind Traefik, Caddy, or nginx-proxy-manager. The SQLite database is a single file, making backups trivial.

## Screenshots

[Include 2-3 screenshots here]

## What's Next

I'm planning to add:
- PostgreSQL support
- Calendar view
- RSS feed
- Home Assistant integration

## Links

- **GitHub:** https://github.com/herms14/homelab-chronicle
- **Demo:** (if you want to set one up)

Would love to hear your feedback and feature suggestions! This started as a personal project but I think it could be useful for others in the community.
```

---

## Posting Tips

1. **Screenshots are crucial** - Take 2-3 good screenshots of:
   - Main timeline view with several events
   - Event detail/editor view
   - Mobile responsive view (optional but nice)

2. **Post timing** - Best times for r/selfhosted:
   - Weekday mornings (US timezone)
   - Avoid weekends

3. **Engage with comments** - Reply to questions and feedback promptly

4. **Flair** - Use "New Release" flair if available

5. **Cross-post** - Consider also posting to:
   - r/homelab
   - r/docker
   - r/devops (if appropriate)

---

## Screenshot Suggestions

Capture these views for maximum impact:

1. **Hero shot**: Full timeline with 5-10 events visible, showing the year/month grouping
2. **Event detail**: Expanded event showing rich content, code blocks, images
3. **Editor**: TipTap editor with some content being edited
4. **Mobile**: Timeline on a phone-sized viewport

Use a tool like [CleanShot](https://cleanshot.com/) or browser DevTools to capture clean screenshots.

---

## Hashtags/Keywords (for discoverability)

- homelab
- self-hosted
- infrastructure-as-code
- documentation
- timeline
- next.js
- docker
- devops
