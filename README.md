# Homelab Chronicle

A visual timeline application for documenting and tracking your homelab infrastructure journey. Built with Next.js 14, Prisma, and SQLite.

![Homelab Chronicle](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker)

## Overview

Homelab Chronicle helps you document every milestone, deployment, fix, and upgrade in your homelab. Whether you're tracking Proxmox cluster expansions, Docker service deployments, or network reconfigurations, Chronicle provides a beautiful timeline view of your infrastructure evolution.

### Key Features

- **Visual Timeline** - Chronological view of all homelab events with category-based filtering
- **Rich Event Editor** - TipTap-powered rich text editor with code snippet support
- **Image Uploads** - Drag-and-drop photos and screenshots with type categorization
- **Search & Filtering** - Full-text search with faceted filters (category, tags, date range, infrastructure node)
- **Statistics Dashboard** - Charts and metrics showing your homelab activity
- **Infrastructure Map** - Visual representation of your infrastructure nodes
- **"On This Day"** - See what you did on this date in previous years
- **Webhook Integrations** - Auto-capture events from GitLab, Ansible, Watchtower, Prometheus
- **Import/Export** - Backup and restore your timeline data (JSON format)
- **Report Generation** - Generate HTML, Markdown, or JSON reports

## Screenshots

### Timeline View
The main timeline shows all events chronologically with category icons, tags, and thumbnails.

### Event Detail
Each event can include rich text content, code snippets, images, and related events.

### Admin Panel
Create and edit events with the intuitive admin interface.

## Quick Start

### Prerequisites

- Node.js 18+ or Docker
- npm or yarn

### Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/homelab-chronicle.git
cd homelab-chronicle

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your settings

# Initialize database
npx prisma generate
npx prisma db push

# Seed with sample data (optional)
npx prisma db seed

# Start development server
npm run dev
```

Visit `http://localhost:3000` to see your Chronicle.

### Docker Deployment

```bash
# Build the image
docker build -t homelab-chronicle:latest .

# Run with Docker
docker run -d \
  --name homelab-chronicle \
  -p 3000:3000 \
  -v $(pwd)/data:/data \
  -v $(pwd)/uploads:/app/public/uploads \
  -e DATABASE_URL=file:/data/chronicle.db \
  homelab-chronicle:latest
```

Or use Docker Compose:

```bash
docker-compose up -d
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite database path | `file:./data/chronicle.db` |
| `NEXTAUTH_URL` | Application URL | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Session encryption key | (generate with `openssl rand -base64 32`) |
| `AUTHENTIK_CLIENT_ID` | OAuth client ID (optional) | - |
| `AUTHENTIK_CLIENT_SECRET` | OAuth client secret (optional) | - |
| `AUTHENTIK_ISSUER` | OAuth issuer URL (optional) | - |

### Authentication (Optional)

Chronicle supports optional authentication via Authentik OAuth. To enable:

1. Create an OAuth2 application in Authentik
2. Set the redirect URI to `https://your-domain/api/auth/callback/authentik`
3. Configure the environment variables above

By default, authentication is disabled for ease of use in personal homelabs.

## Project Structure

```
homelab-chronicle/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── admin/              # Admin pages (create/edit events)
│   │   ├── api/                # API routes
│   │   │   ├── events/         # CRUD operations for events
│   │   │   ├── upload/         # Image upload endpoint
│   │   │   ├── search/         # Full-text search
│   │   │   ├── stats/          # Statistics endpoint
│   │   │   └── webhooks/       # Integration webhooks
│   │   ├── event/[id]/         # Event detail page
│   │   ├── search/             # Search page
│   │   ├── stats/              # Statistics dashboard
│   │   └── infrastructure/     # Infrastructure map
│   ├── components/
│   │   ├── admin/              # Admin components (EventForm)
│   │   ├── editor/             # TipTap rich text editor
│   │   ├── layout/             # Header, navigation
│   │   ├── timeline/           # Timeline components
│   │   └── ui/                 # shadcn/ui components
│   └── lib/                    # Utilities and configurations
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Sample data seeder
├── public/
│   └── uploads/                # Uploaded images
├── ansible-integration/        # Ansible callback plugin
├── discord-integration/        # Discord bot integration
└── docker-compose.yml          # Docker Compose configuration
```

## API Reference

### Events

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/events` | List all events (supports filtering) |
| `POST` | `/api/events` | Create a new event |
| `GET` | `/api/events/[id]` | Get event by ID |
| `PUT` | `/api/events/[id]` | Update event |
| `DELETE` | `/api/events/[id]` | Delete event |

### Search

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/search` | Full-text search with facets |

Query parameters:
- `q` - Search query
- `category` - Filter by category
- `tag` - Filter by tag (can be repeated)
- `node` - Filter by infrastructure node
- `startDate` / `endDate` - Date range filter

### Upload

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/upload` | Upload an image |

### Webhooks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/webhooks/gitlab` | GitLab push/merge events |
| `POST` | `/api/webhooks/ansible` | Ansible playbook completions |
| `POST` | `/api/webhooks/watchtower` | Container update notifications |
| `POST` | `/api/webhooks/prometheus` | Prometheus alert events |

## Event Categories

| Category | Icon | Description |
|----------|------|-------------|
| `infrastructure` | Server | Proxmox, VMs, LXCs, hardware |
| `service` | Box | Docker services, applications |
| `milestone` | Trophy | Major achievements, project completions |
| `fix` | Wrench | Bug fixes, troubleshooting |
| `documentation` | FileText | Docs updates, tutorials |
| `network` | Network | Networking, VLANs, firewall rules |
| `storage` | HardDrive | NAS, backups, storage changes |

## Integrations

### Ansible Callback Plugin

Automatically create timeline events when Ansible playbooks complete.

```yaml
# ansible.cfg
[defaults]
callback_plugins = ./callback_plugins
callback_whitelist = chronicle_callback

[chronicle]
url = https://chronicle.yourdomain.com
```

See [ansible-integration/README.md](./ansible-integration/README.md) for details.

### GitLab Webhook

Configure a webhook in GitLab to automatically log pushes and merge requests.

1. Go to your GitLab project → Settings → Webhooks
2. URL: `https://chronicle.yourdomain.com/api/webhooks/gitlab`
3. Trigger: Push events, Merge request events

### Watchtower Integration

Log container updates automatically when Watchtower updates your containers.

```yaml
# docker-compose.yml for Watchtower
environment:
  - WATCHTOWER_NOTIFICATIONS=http
  - WATCHTOWER_NOTIFICATION_URL=https://chronicle.yourdomain.com/api/webhooks/watchtower
```

## Deployment with Traefik

Example Traefik configuration for reverse proxy with SSL:

```yaml
http:
  routers:
    chronicle:
      rule: "Host(`chronicle.yourdomain.com`)"
      entryPoints:
        - websecure
      service: chronicle
      tls:
        certResolver: letsencrypt

  services:
    chronicle:
      loadBalancer:
        servers:
          - url: "http://chronicle-host:3000"
```

## Development

### Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: SQLite with Prisma ORM
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Rich Text**: TipTap Editor
- **Icons**: Lucide React

### Running Tests

```bash
npm run test
```

### Building for Production

```bash
npm run build
npm start
```

### Database Migrations

```bash
# Create a migration
npx prisma migrate dev --name your_migration_name

# Apply migrations in production
npx prisma migrate deploy
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [TipTap](https://tiptap.dev/) - Headless rich text editor
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

---

Built with love for the homelab community.
