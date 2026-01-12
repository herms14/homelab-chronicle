# Integrations Guide

Homelab Chronicle can automatically capture events from various homelab tools. This guide covers setting up each integration.

## Table of Contents

1. [Ansible Integration](#ansible-integration)
2. [GitLab Integration](#gitlab-integration)
3. [Watchtower Integration](#watchtower-integration)
4. [Prometheus/Alertmanager Integration](#prometheusalertmanager-integration)
5. [Discord Bot Integration](#discord-bot-integration)
6. [Custom Integrations](#custom-integrations)

## Ansible Integration

Automatically log Ansible playbook executions to your timeline.

### Setup

1. Copy the callback plugin to your Ansible directory:

```bash
mkdir -p /etc/ansible/callback_plugins
cp ansible-integration/chronicle_callback.py /etc/ansible/callback_plugins/
```

2. Configure Ansible to use the plugin:

```ini
# /etc/ansible/ansible.cfg
[defaults]
callback_plugins = /etc/ansible/callback_plugins
callback_whitelist = chronicle_callback

[chronicle]
url = https://chronicle.yourdomain.com
# Optional: API key if authentication is enabled
# api_key = your-api-key
```

3. Alternatively, configure via environment variables:

```bash
export CHRONICLE_URL=https://chronicle.yourdomain.com
export CHRONICLE_API_KEY=your-api-key  # Optional
```

### What Gets Logged

The plugin creates timeline events including:
- Playbook name
- Target hosts
- Task statistics (ok, changed, failed, skipped)
- Execution duration
- Success/failure status

### Example Event

When you run:
```bash
ansible-playbook deploy-monitoring.yml -i inventory
```

Chronicle creates an event like:
- **Title**: "Ansible: deploy-monitoring.yml completed"
- **Category**: `service`
- **Tags**: `ansible`, `automation`
- **Content**: Task summary, host details, duration

## GitLab Integration

Capture Git pushes and merge requests from your GitLab instance.

### Setup

1. In your GitLab project, go to **Settings → Webhooks**

2. Add a new webhook:
   - **URL**: `https://chronicle.yourdomain.com/api/webhooks/gitlab`
   - **Secret Token**: (optional, for verification)
   - **Trigger**:
     - ✅ Push events
     - ✅ Merge request events

3. Click **Add webhook**

### What Gets Logged

**Push Events:**
- Commit messages
- Files changed
- Branch name
- Author information

**Merge Request Events:**
- MR title and description
- Source and target branches
- Approval status

### Filtering

To only log events from specific branches:

```typescript
// In your webhook handler, you can filter:
if (payload.ref !== 'refs/heads/main') {
  return; // Skip non-main branches
}
```

## Watchtower Integration

Automatically log container updates when Watchtower updates your Docker containers.

### Setup

Add notification configuration to your Watchtower container:

```yaml
# docker-compose.yml
services:
  watchtower:
    image: containrrr/watchtower
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    environment:
      - WATCHTOWER_NOTIFICATIONS=http
      - WATCHTOWER_NOTIFICATION_URL=https://chronicle.yourdomain.com/api/webhooks/watchtower
      - WATCHTOWER_NOTIFICATION_REPORT=true
```

Or with Docker run:

```bash
docker run -d \
  --name watchtower \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -e WATCHTOWER_NOTIFICATIONS=http \
  -e WATCHTOWER_NOTIFICATION_URL=https://chronicle.yourdomain.com/api/webhooks/watchtower \
  containrrr/watchtower
```

### What Gets Logged

- Container name
- Old image version
- New image version
- Update timestamp
- Update status (success/failure)

## Prometheus/Alertmanager Integration

Log alerts and critical events from your monitoring stack.

### Setup

Configure Alertmanager to send webhooks:

```yaml
# alertmanager.yml
route:
  receiver: 'chronicle'

receivers:
  - name: 'chronicle'
    webhook_configs:
      - url: 'https://chronicle.yourdomain.com/api/webhooks/prometheus'
        send_resolved: true
```

### What Gets Logged

- Alert name and severity
- Affected service/host
- Alert description
- Resolution status

### Filtering Alerts

You can configure which alerts create timeline events by severity:

```yaml
route:
  routes:
    # Only send critical alerts to Chronicle
    - match:
        severity: critical
      receiver: 'chronicle'
```

## Discord Bot Integration

View and manage your timeline from Discord.

### Features

- `/chronicle recent` - View recent events
- `/chronicle search <query>` - Search events
- `/chronicle stats` - View statistics
- `/chronicle add` - Create new event (interactive)

### Setup

1. Create a Discord Application at https://discord.com/developers

2. Create a bot and get the token

3. Configure the bot:

```bash
cd discord-integration
cp .env.example .env
# Edit .env with your bot token and Chronicle URL
```

4. Run the bot:

```bash
npm install
npm start
```

Or with Docker:

```bash
docker build -t chronicle-discord-bot .
docker run -d \
  --name chronicle-discord \
  -e DISCORD_TOKEN=your-token \
  -e CHRONICLE_URL=https://chronicle.yourdomain.com \
  chronicle-discord-bot
```

### Commands Reference

| Command | Description |
|---------|-------------|
| `/chronicle recent [count]` | Show recent events (default: 5) |
| `/chronicle search <query>` | Search for events |
| `/chronicle stats` | Show timeline statistics |
| `/chronicle categories` | List event categories |
| `/chronicle on-this-day` | Show historical events |

## Custom Integrations

### Creating Your Own Integration

You can create custom integrations using the Chronicle API.

#### Example: Script to Log System Updates

```bash
#!/bin/bash
# /opt/scripts/log-updates.sh

# Run apt update and capture output
UPDATE_OUTPUT=$(apt update 2>&1)
UPGRADABLE=$(apt list --upgradable 2>/dev/null | grep -c upgradable)

if [ "$UPGRADABLE" -gt 0 ]; then
  # Create Chronicle event
  curl -X POST https://chronicle.yourdomain.com/api/events \
    -H "Content-Type: application/json" \
    -d "{
      \"title\": \"System Updates Available: $UPGRADABLE packages\",
      \"date\": \"$(date -I)\",
      \"content\": \"<p>$UPGRADABLE packages can be upgraded.</p><pre>$UPDATE_OUTPUT</pre>\",
      \"category\": \"infrastructure\",
      \"tags\": [\"updates\", \"security\", \"apt\"],
      \"source\": \"script\",
      \"infrastructureNode\": \"$(hostname)\"
    }"
fi
```

Add to crontab:
```bash
0 6 * * * /opt/scripts/log-updates.sh
```

#### Example: Python Integration

```python
import requests
from datetime import datetime

CHRONICLE_URL = "https://chronicle.yourdomain.com"

def log_event(title, content, category="service", tags=None, node=None):
    """Log an event to Chronicle."""
    response = requests.post(
        f"{CHRONICLE_URL}/api/events",
        json={
            "title": title,
            "date": datetime.now().isoformat(),
            "content": content,
            "category": category,
            "tags": tags or [],
            "source": "python-script",
            "infrastructureNode": node,
        }
    )
    return response.json()

# Example usage
log_event(
    title="Database Backup Completed",
    content="<p>Daily backup of PostgreSQL completed successfully.</p>",
    category="storage",
    tags=["backup", "postgresql", "automated"],
    node="db-server"
)
```

#### Example: Home Assistant Integration

```yaml
# configuration.yaml
rest_command:
  chronicle_event:
    url: "https://chronicle.yourdomain.com/api/events"
    method: POST
    content_type: "application/json"
    payload: >
      {
        "title": "{{ title }}",
        "date": "{{ now().isoformat() }}",
        "content": "{{ content }}",
        "category": "{{ category | default('service') }}",
        "tags": {{ tags | default([]) | tojson }},
        "source": "home-assistant",
        "infrastructureNode": "homeassistant"
      }

# Automation example
automation:
  - alias: "Log Smart Home Events"
    trigger:
      - platform: state
        entity_id: binary_sensor.front_door
        to: "on"
    action:
      - service: rest_command.chronicle_event
        data:
          title: "Front Door Opened"
          content: "<p>Front door was opened at {{ now().strftime('%H:%M') }}</p>"
          category: "service"
          tags:
            - home-assistant
            - security
```

### Webhook Payload Format

For custom webhooks, send POST requests with this structure:

```json
{
  "title": "Event Title",
  "date": "2024-01-12T10:30:00Z",
  "content": "<p>HTML content describing the event</p>",
  "category": "service",
  "tags": ["tag1", "tag2"],
  "services": ["Service Name"],
  "infrastructureNode": "hostname",
  "source": "custom-integration",
  "sourceRef": "optional-reference-id"
}
```

### Best Practices

1. **Use meaningful titles** - Make them searchable and descriptive
2. **Include relevant tags** - Helps with filtering and searching
3. **Set infrastructure node** - Links events to specific hosts
4. **Use appropriate categories** - Helps organize the timeline
5. **Include context in content** - Add details that will be useful later
6. **Set source field** - Identifies where events originated
