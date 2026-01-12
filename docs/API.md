# API Reference

Complete API documentation for Homelab Chronicle.

## Base URL

```
https://chronicle.yourdomain.com/api
```

## Authentication

By default, API endpoints are open for ease of use in personal homelabs. Authentication via Authentik OAuth can be optionally enabled.

## Events API

### List Events

Retrieve all events with optional filtering.

```
GET /api/events
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category (e.g., `infrastructure`, `service`) |
| `search` | string | Search in title and content |
| `limit` | number | Maximum number of events to return |

**Response:**

```json
[
  {
    "id": "clxyz123",
    "title": "Deployed Traefik v3",
    "date": "2024-12-19T00:00:00.000Z",
    "content": "<h3>Reverse Proxy Setup</h3>...",
    "category": "service",
    "icon": null,
    "tags": "[\"traefik\", \"reverse-proxy\", \"ssl\"]",
    "source": "manual",
    "sourceRef": null,
    "services": "[\"Traefik\"]",
    "infrastructureNode": "traefik-lxc",
    "images": [
      {
        "id": "img123",
        "filename": "traefik-dashboard.png",
        "path": "/uploads/traefik-dashboard.png",
        "altText": "Traefik Dashboard",
        "imageType": "screenshot"
      }
    ],
    "createdAt": "2024-12-19T10:30:00.000Z",
    "updatedAt": "2024-12-19T10:30:00.000Z"
  }
]
```

### Get Single Event

```
GET /api/events/[id]
```

**Response:** Same as single item in list response.

### Create Event

```
POST /api/events
```

**Request Body:**

```json
{
  "title": "Deployed New Service",
  "date": "2024-01-12",
  "content": "<p>Deployed a new monitoring stack...</p>",
  "category": "service",
  "tags": ["monitoring", "grafana", "prometheus"],
  "services": ["Grafana", "Prometheus"],
  "infrastructureNode": "docker-utils",
  "source": "manual",
  "sourceRef": null,
  "images": [
    {
      "path": "/uploads/1234567890-screenshot.png",
      "filename": "screenshot.png",
      "altText": "Dashboard screenshot",
      "imageType": "screenshot"
    }
  ]
}
```

**Response:** Created event object with `201 Created` status.

### Update Event

```
PUT /api/events/[id]
```

**Request Body:** Same as create, all fields optional.

**Response:** Updated event object.

### Delete Event

```
DELETE /api/events/[id]
```

**Response:**

```json
{
  "success": true
}
```

## Search API

### Full-Text Search

```
GET /api/search
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `q` | string | Search query |
| `category` | string | Filter by category |
| `source` | string | Filter by source |
| `node` | string | Filter by infrastructure node |
| `tag` | string | Filter by tag (can repeat for multiple) |
| `startDate` | string | Start date (YYYY-MM-DD) |
| `endDate` | string | End date (YYYY-MM-DD) |

**Response:**

```json
{
  "query": "traefik",
  "totalCount": 5,
  "events": [...],
  "facets": {
    "categories": [
      { "name": "service", "count": 3 },
      { "name": "infrastructure", "count": 2 }
    ],
    "sources": [
      { "name": "manual", "count": 4 },
      { "name": "ansible", "count": 1 }
    ],
    "tags": [
      { "name": "traefik", "count": 5 },
      { "name": "ssl", "count": 3 }
    ],
    "services": [
      { "name": "Traefik", "count": 5 }
    ],
    "nodes": [
      { "name": "traefik-lxc", "count": 5 }
    ]
  }
}
```

## Upload API

### Upload Image

```
POST /api/upload
```

**Content-Type:** `multipart/form-data`

**Form Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | File | Yes | Image file (JPEG, PNG, GIF, WebP, SVG) |
| `eventId` | string | No | Event ID to attach image to |
| `altText` | string | No | Alt text for the image |
| `imageType` | string | No | Type: `general`, `screenshot`, `before`, `after`, `diagram` |

**Response:**

```json
{
  "filename": "1704567890123-screenshot.png",
  "path": "/uploads/1704567890123-screenshot.png",
  "altText": null,
  "imageType": "general"
}
```

**Constraints:**
- Maximum file size: 10MB
- Allowed types: JPEG, PNG, GIF, WebP, SVG

### Delete Image

```
DELETE /api/upload?id=[imageId]
```

**Response:**

```json
{
  "success": true
}
```

## Statistics API

### Get Statistics

```
GET /api/stats
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `period` | string | Time period: `week`, `month`, `year`, `all` |

**Response:**

```json
{
  "period": "all",
  "totalEvents": 42,
  "byCategory": {
    "infrastructure": 10,
    "service": 20,
    "milestone": 5,
    "fix": 4,
    "network": 2,
    "storage": 1
  },
  "bySource": {
    "manual": 30,
    "ansible": 8,
    "gitlab": 4
  },
  "byMonth": {
    "2024-10": 5,
    "2024-11": 10,
    "2024-12": 15,
    "2025-01": 12
  },
  "byDayOfWeek": [5, 8, 7, 6, 9, 4, 3],
  "topTags": [
    { "tag": "docker", "count": 15 },
    { "tag": "proxmox", "count": 10 }
  ],
  "topServices": [
    { "service": "Traefik", "count": 8 },
    { "service": "Grafana", "count": 6 }
  ],
  "nodeCounts": {
    "node01": 5,
    "docker-utils": 12,
    "traefik-lxc": 8
  },
  "streak": 5,
  "busiestDay": {
    "date": "2024-12-19",
    "count": 4
  }
}
```

## Webhooks

### GitLab Webhook

```
POST /api/webhooks/gitlab
```

Automatically creates events from GitLab push and merge request events.

**Headers:**
- `X-Gitlab-Event`: Event type

**Supported Events:**
- `Push Hook` - Creates event for code pushes
- `Merge Request Hook` - Creates event for merge requests

### Ansible Webhook

```
POST /api/webhooks/ansible
```

Creates events from Ansible playbook completions.

**Request Body:**

```json
{
  "playbook": "deploy-monitoring.yml",
  "status": "success",
  "host": "docker-utils",
  "tasks_completed": 15,
  "duration": "2m 30s",
  "changed": 5,
  "failures": 0
}
```

### Watchtower Webhook

```
POST /api/webhooks/watchtower
```

Creates events when Watchtower updates containers.

**Request Body:**

```json
{
  "entries": [
    {
      "name": "grafana",
      "old_image": "grafana/grafana:10.0.0",
      "new_image": "grafana/grafana:10.1.0",
      "time": "2024-01-12T10:30:00Z"
    }
  ]
}
```

### Prometheus Webhook

```
POST /api/webhooks/prometheus
```

Creates events from Prometheus Alertmanager notifications.

**Request Body:** Standard Alertmanager webhook payload.

## On This Day API

### Get Historical Events

```
GET /api/on-this-day
```

Returns events that occurred on this date in previous years.

**Response:**

```json
{
  "date": "01-12",
  "events": [
    {
      "id": "clxyz123",
      "title": "First Proxmox Node Setup",
      "date": "2023-01-12T00:00:00.000Z",
      "category": "infrastructure",
      "yearsAgo": 2
    }
  ]
}
```

## Export/Import API

### Export Events

```
GET /api/export
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `format` | string | Export format: `json` (default) |
| `startDate` | string | Filter start date |
| `endDate` | string | Filter end date |

**Response:** JSON file download with all events.

### Import Events

```
POST /api/import
```

**Content-Type:** `application/json`

**Request Body:** Array of event objects (same format as export).

**Response:**

```json
{
  "imported": 25,
  "skipped": 2,
  "errors": []
}
```

## Error Responses

All endpoints return errors in this format:

```json
{
  "error": "Error message description"
}
```

**Common HTTP Status Codes:**

| Code | Description |
|------|-------------|
| `200` | Success |
| `201` | Created |
| `400` | Bad Request - Invalid parameters |
| `404` | Not Found - Resource doesn't exist |
| `500` | Internal Server Error |

## Rate Limiting

No rate limiting is applied by default. If deploying publicly, consider adding rate limiting at the reverse proxy level.

## CORS

CORS is configured to allow requests from any origin by default. For production deployments, you may want to restrict this in `next.config.js`.
