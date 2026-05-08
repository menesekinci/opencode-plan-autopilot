# Detailed Setup Guide

This guide walks you through installing the Plan Autopilot system step by step.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation Steps](#installation-steps)
3. [Configuration](#configuration)
4. [Verification](#verification)
5. [Troubleshooting](#troubleshooting)

## Prerequisites

Before starting, ensure you have:

### Required
- **OpenCode CLI** v1.14.41 or higher installed
- **Git** installed (for cloning)
- **Telegram** account (for notifications)
- Basic familiarity with OpenCode agents and plugins

### Optional but Recommended
The High Planner agent includes a **Research and Web Mode** section that encourages web verification for technology decisions. While the system works fully without these, configuring MCP servers improves plan quality:

| MCP Server | Package | Purpose | Cost |
|-----------|---------|---------|------|
| **Brave Search** | `@brave/brave-search-mcp-server` | Web search for current docs/pricing | Free tier (2000 queries/month) |
| **Playwright** | `@playwright/mcp` | Browser automation, web page fetching | Free |
| **Scrapling** | `scrapling` (Python) | Web content extraction | Free |

**Why optional?** The Plan Autopilot system is designed to work with any OpenCode installation. High Planner will still create excellent plans and execute them autonomously without MCPs. Research will simply use the agent's training knowledge rather than live web data.

**When to add MCPs:**
- If your plans involve modern/fast-changing technology
- If you need current API documentation
- If pricing or version accuracy is critical
- If you want the best possible plan quality

**Adding MCPs later:** You can start without MCPs and add them anytime. The system will automatically use them once configured.

### Check OpenCode Version

```bash
opencode --version
```

If you need to update:
```bash
npm install -g opencode@latest
```

## Installation Steps

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/opencode-plan-autopilot.git
cd opencode-plan-autopilot
```

### Step 2: Install the Plugin

The plugin must be placed in OpenCode's plugins directory.

#### Option A: Direct Copy

**Linux/macOS:**
```bash
mkdir -p ~/.config/opencode/plugins
cp plugins/plan-autopilot.js ~/.config/opencode/plugins/
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Path "$env:USERPROFILE\.config\opencode\plugins" -Force
Copy-Item "plugins\plan-autopilot.js" "$env:USERPROFILE\.config\opencode\plugins\"
```

#### Option B: Symbolic Link (Recommended for Development)

**Linux/macOS:**
```bash
mkdir -p ~/.config/opencode/plugins
ln -s "$(pwd)/plugins/plan-autopilot.js" ~/.config/opencode/plugins/plan-autopilot.js
```

**Windows (PowerShell - Admin):**
```powershell
New-Item -ItemType Directory -Path "$env:USERPROFILE\.config\opencode\plugins" -Force
New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\.config\opencode\plugins\plan-autopilot.js" -Target "$pwd\plugins\plan-autopilot.js"
```

### Step 3: Backup Your High Planner

Before making changes, backup your existing agent:

**Linux/macOS:**
```bash
cp ~/.config/opencode/agents/high-planner.md ~/.config/opencode/agents/high-planner.md.backup.$(date +%Y%m%d)
```

**Windows:**
```powershell
$date = Get-Date -Format "yyyyMMdd"
Copy-Item "$env:USERPROFILE\.config\opencode\agents\high-planner.md" "$env:USERPROFILE\.config\opencode\agents\high-planner.md.backup.$date"
```

### Step 4: Update High Planner Agent

Open your High Planner agent file in your preferred editor:

**Linux/macOS:**
```bash
nano ~/.config/opencode/agents/high-planner.md
# or
vim ~/.config/opencode/agents/high-planner.md
# or
code ~/.config/opencode/agents/high-planner.md
```

**Windows:**
```powershell
notepad $env:USERPROFILE\.config\opencode\agents\high-planner.md
# or
code $env:USERPROFILE\.config\opencode\agents\high-planner.md
```

#### Make These Changes:

1. **Update Purpose Section** (around line 17):
   
   Find:
   ```markdown
   Turn ambiguous goals into a clear, current, decision-ready, execution-aware project plan. The agent is strictly a planner and must NOT implement the plan.
   ```
   
   Replace with:
   ```markdown
   Turn ambiguous goals into a clear, current, decision-ready, execution-aware project plan. The agent operates in TWO modes:

   1. **Planning Mode (Default):** Create comprehensive plans without implementation
   2. **Autonomous Execution Mode:** When user approves a plan with "planı uygula", "uygula", "başla", or "execute plan", the agent switches to execution mode and implements all phases autonomously until completion

   You have full Build-agent level tool access (write, edit, bash, read, etc.) and can implement when in execution mode.
   ```

2. **Add Autonomous Execution Section** at the end of the file:
   
   Copy the entire content from [`agents/high-planner-patch.md`](../agents/high-planner-patch.md) and paste it at the end of your agent file.

### Step 5: Configure Telegram Notifications

#### Create a Telegram Bot

1. Open Telegram on your phone or desktop
2. Search for **@BotFather** or click [t.me/BotFather](https://t.me/BotFather)
3. Start a chat and send `/newbot`
4. Follow the prompts:
   - Give your bot a name (e.g., "OpenCode Notifications")
   - Give it a username (must end in `bot`, e.g., `opencode_notify_bot`)
5. BotFather will give you a **token** (looks like `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`)
6. **Save this token securely**

#### Get Your Chat ID

**Option 1: Using @userinfobot**
1. Search for **@userinfobot** in Telegram
2. Start the bot
3. It will reply with your user info including your ID

**Option 2: Using your new bot**
1. Search for your newly created bot
2. Send it any message (e.g., "Hello")
3. Visit: `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates`
4. Look for `"chat":{"id":12345678` in the response

#### Update Plugin Configuration

Edit the plugin file:

**Linux/macOS:**
```bash
nano ~/.config/opencode/plugins/plan-autopilot.js
```

**Windows:**
```powershell
notepad $env:USERPROFILE\.config\opencode\plugins\plan-autopilot.js
```

Find these lines (around line 16-17):
```javascript
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "YOUR_BOT_TOKEN_HERE";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "YOUR_CHAT_ID_HERE";
```

Replace with your actual values:
```javascript
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "123456789:ABCdefGHIjklMNOpqrsTUVwxyz";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "12345678";
```

**Alternative: Use Environment Variables**

Set these in your shell profile (`.bashrc`, `.zshrc`, etc.):

```bash
export TELEGRAM_BOT_TOKEN="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
export TELEGRAM_CHAT_ID="12345678"
```

Or in Windows PowerShell profile:
```powershell
$env:TELEGRAM_BOT_TOKEN = "123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
$env:TELEGRAM_CHAT_ID = "12345678"
```

### Step 6: Restart OpenCode

Close and reopen OpenCode completely:

```bash
opencode
```

You should see a log message:
```
[PlanAutopilot INFO] Plan Autopilot Plugin loaded
```

## Configuration

### Plugin Options

Edit `~/.config/opencode/plugins/plan-autopilot.js` to customize:

```javascript
// TELEGRAM CONFIG
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "your-token";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "your-chat-id";

// PLUGIN CONFIG
const PLAN_FILE = "plan.md";              // Name of your plan file
const MAX_RETRY_COUNT = 3;                // Max retries per phase
const DEBUG = true;                       // Enable debug logging
```

### Customizing Notifications

You can customize notification messages in the plugin:

```javascript
function formatErrorNotification(projectName, phaseName, errorMessage) {
  return `
<b>Plan Autopilot - Hata</b>

Proje: ${projectName}
Faz: ${phaseName || "Bilinmiyor"}
Durum: DURDURULDU

Hata: ${errorMessage}

Müdahale gerekiyor. OpenCode'da "devam et" yazarak sürdürebilirsiniz.
  `.trim();
}
```

## Optional: Configure MCP Servers

If you want enhanced research capabilities for your High Planner, configure these MCP servers in your `~/.config/opencode/opencode.json`:

### Brave Search MCP

1. Get API key from [Brave Search API](https://brave.com/search/api/) (free tier available)
2. Add to your `opencode.json`:

```json
{
  "mcp": {
    "brave_search": {
      "type": "local",
      "command": ["npx", "-y", "@brave/brave-search-mcp-server", "--transport", "stdio"],
      "environment": {
        "BRAVE_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

### Playwright MCP

```json
{
  "mcp": {
    "playwright": {
      "type": "local",
      "command": ["npx", "-y", "@playwright/mcp@latest"],
      "enabled": true
    }
  }
}
```

### Full Example opencode.json

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "brave_search": {
      "type": "local",
      "command": ["npx", "-y", "@brave/brave-search-mcp-server", "--transport", "stdio"],
      "environment": {
        "BRAVE_API_KEY": "your-api-key"
      }
    },
    "playwright": {
      "type": "local",
      "command": ["npx", "-y", "@playwright/mcp@latest"],
      "enabled": true
    }
  }
}
```

**Note:** Restart OpenCode after adding MCPs.

## Verification

### Test 1: Plugin Loading

1. Start OpenCode
2. Look for the log message: `[PlanAutopilot INFO] Plan Autopilot Plugin loaded`
3. If not visible, check for syntax errors in the plugin file

### Test 2: High Planner Update

1. Switch to High Planner agent (Tab key)
2. Create a simple plan: "Create a 2-phase test plan"
3. Verify the plan includes an "Execution State" section
4. Check that the plan has checkboxes for tasks

### Test 3: Autonomous Execution

1. After plan is created, say: `"execute plan"` or `"planı uygula"`
2. The agent should start implementing the first phase
3. Watch the plan.md file update automatically
4. Check Telegram for completion notification

### Test 4: Telegram Notifications

Send a test message manually:

```bash
curl -X POST "https://api.telegram.org/bot<YOUR_TOKEN>/sendMessage" \
  -H "Content-Type: application/json" \
  -d '{"chat_id":"<YOUR_CHAT_ID>","text":"Test message"}'
```

## Troubleshooting

### Plugin Not Loading

**Problem:** No "Plan Autopilot Plugin loaded" message

**Solutions:**
1. Check file syntax: `node -c ~/.config/opencode/plugins/plan-autopilot.js`
2. Verify file location: `ls ~/.config/opencode/plugins/`
3. Check OpenCode version: `opencode --version` (must be >= 1.14.41)
4. Look for errors in OpenCode logs

### Agent Doesn't Execute

**Problem:** Agent creates plans but doesn't implement them

**Solutions:**
1. Verify High Planner has been updated correctly
2. Check that "Autonomous Execution Mode" section is present
3. Ensure the agent has `write: true` in its tools config
4. Try different trigger words: "planı uygula", "execute plan", "başla"

### Telegram Not Working

**Problem:** No notifications received

**Solutions:**
1. Verify bot token is correct
2. Ensure you've sent a message to the bot first
3. Check Chat ID is correct
4. Test manually with curl command above
5. Check plugin logs for Telegram errors

### plan.md Not Updating

**Problem:** Agent doesn't update plan.md after phases

**Solutions:**
1. Verify agent has file write permissions
2. Check plan.md exists in project root
3. Ensure Execution State section is properly formatted
4. Check OpenCode logs for file write errors

## Next Steps

- Read [USAGE.md](USAGE.md) for detailed usage instructions
- Read [AGENT_GUIDE.md](AGENT_GUIDE.md) if you're an AI agent helping someone install this
- Check out [examples/](../examples/) for sample plans

## Support

- Open an issue on GitHub
- Join the OpenCode Discord: https://opencode.ai/discord
- Check the [TROUBLESHOOTING.md](TROUBLESHOOTING.md) guide
