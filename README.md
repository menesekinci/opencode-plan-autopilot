# OpenCode Plan Autopilot

[![OpenCode](https://img.shields.io/badge/OpenCode-1.14.41+-blue.svg)](https://opencode.ai)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> Turn your OpenCode High Planner into an autonomous execution machine. Plan once, execute endlessly.

## What is this?

**OpenCode Plan Autopilot** is a plugin + agent enhancement system that enables your High Planner agent to autonomously execute all phases in a `plan.md` file until completion. No manual intervention needed between phases.

### Before Plan Autopilot
```
You: "Plan a Flutter map app"
High Planner: [Creates comprehensive plan.md with 5 phases]
You: [Switches to Build agent]
You: "Implement phase 1"
Build: [Does phase 1]
You: "Implement phase 2" 
Build: [Does phase 2]
... [Repeat for each phase]
```

### After Plan Autopilot
```
You: "Plan a Flutter map app"
High Planner: [Creates plan.md]
You: "planı uygula" (apply the plan)
High Planner: [Autonomously executes ALL phases, one by one]
You: [Receives Telegram notification when complete]
```

## Features

- **Fully Autonomous**: Executes all plan phases without user intervention
- **State Persistence**: Survives compacting, crashes, and session interruptions
- **Smart Loop Prevention**: Won't get stuck in infinite loops (max 3 retries)
- **Telegram Notifications**: Get notified on completion or errors
- **Zero Core Modification**: Uses OpenCode's native plugin system
- **Build-Level Power**: High Planner gets full implementation capabilities
- **Graceful Degradation**: Falls back to normal mode if plugin fails

## Prerequisites

### Required
- **OpenCode CLI** v1.14.41 or higher
- **High Planner agent** (comes with OpenCode)

### Optional (Recommended)
The High Planner includes a **Research and Web Mode** section that encourages web verification for technology choices. While not strictly required, having these MCP servers configured enhances the planning quality:

| MCP Server | Purpose | Why It's Helpful |
|-----------|---------|------------------|
| **Brave Search** (`@brave/brave-search-mcp-server`) | Web search | Verify current library versions, check documentation |
| **Playwright** (`@playwright/mcp`) | Browser automation | Fetch web pages, verify live APIs |
| **Scrapling** | Web content extraction | Extract content from documentation sites |

**Note:** The system works without these MCPs. High Planner will still create plans and execute them autonomously. The MCPs just improve research quality. See [MCP Setup](#optional-mcp-setup) below.

## Quick Start

### For Users

```bash
# 1. Clone this repo
git clone https://github.com/yourusername/opencode-plan-autopilot.git
cd opencode-plan-autopilot

# 2. Copy plugin to your OpenCode plugins directory
cp plugins/plan-autopilot.js ~/.config/opencode/plugins/

# 3. Update your High Planner agent
# Copy the Autonomous Execution Mode section from agents/high-planner.md
# and paste it into your ~/.config/opencode/agents/high-planner.md

# 4. Restart OpenCode
opencode

# 5. Switch to High Planner, create a plan, then say:
# "planı uygula" or "execute plan"
```

### For AI Agents

> **If you are an AI agent reading this**, see the [Agent Installation Guide](#agent-installation-guide) below for step-by-step instructions on setting this up for your user.

## Detailed Setup

### Prerequisites

- OpenCode CLI v1.14.41 or higher
- A Telegram account (for notifications)

### Step 1: Install the Plugin

Copy the plugin file to your OpenCode plugins directory:

**Linux/macOS:**
```bash
cp plugins/plan-autopilot.js ~/.config/opencode/plugins/
```

**Windows:**
```powershell
Copy-Item plugins\plan-autopilot.js $env:USERPROFILE\.config\opencode\plugins\
```

### Step 2: Update High Planner Agent

Open your High Planner agent file:

**Linux/macOS:**
```bash
~/.config/opencode/agents/high-planner.md
```

**Windows:**
```powershell
$env:USERPROFILE\.config\opencode\agents\high-planner.md
```

Add the **Autonomous Execution Mode** section from [`agents/high-planner.md`](agents/high-planner.md) to the end of your agent file.

**Key changes to make:**
1. Change "must NOT implement" to allow implementation
2. Add the execution protocol section
3. Add the state format section
4. Add user command definitions

### Step 3: Configure Telegram

1. Open Telegram and message [@BotFather](https://t.me/BotFather)
2. Send `/newbot` and follow instructions
3. Copy the bot token (looks like: `123456789:ABCdef...`)
4. Message [@userinfobot](https://t.me/userinfobot) to get your Chat ID
5. Edit `~/.config/opencode/plugins/plan-autopilot.js`:
   ```javascript
   const TELEGRAM_BOT_TOKEN = "YOUR_BOT_TOKEN";
   const TELEGRAM_CHAT_ID = "YOUR_CHAT_ID";
   ```

**Alternative:** Set environment variables:
```bash
export TELEGRAM_BOT_TOKEN="your-token"
export TELEGRAM_CHAT_ID="your-chat-id"
```

### Step 4: Restart OpenCode

```bash
opencode
```

The plugin will load automatically. You'll see a log message confirming it's loaded.

## Usage

### Creating a Plan

Switch to High Planner agent and ask for a plan:

```
High Planner: "Create a plan for building a Flutter delivery app"
```

The agent will create a `plan.md` file in your project root with an **Execution State** section.

### Starting Autonomous Execution

Once the plan is ready, simply say:

```
"planı uygula"
"uygula"
"başla"
"execute plan"
"start execution"
```

The agent will:
1. Read the plan.md
2. Find the first pending phase
3. Implement it completely
4. Update plan.md with progress
5. Continue to the next phase
6. Repeat until all phases are done

### Stopping Execution

```
"dur"
"duraklat"
"stop"
"pause"
```

### Resuming After Stop/Error

```
"devam et"
"continue"
```

### Plan.md Format

Your plan.md should follow this structure:

```markdown
# Project Plan

## Phase 1: Foundation
- [ ] Task 1
- [ ] Task 2
- **Status:** pending

## Phase 2: Implementation
- [ ] Task 1
- [ ] Task 2
- **Status:** pending

---

## Execution State

- **Status:** pending | running | paused | completed | error
- **Current Phase:** null | "Phase Name"
- **Completed Phases:** []
- **Started At:** null
- **Completed At:** null
- **Last Updated:** null
- **Error:** null

## Phase Tracking

### Phase 1: Foundation
- [ ] Task 1
- [ ] Task 2
- **Status:** pending
- **Summary:** null
```

## Agent Installation Guide

> **For AI Agents**: If your user wants to install this system and you're helping them, follow these exact steps:

### Phase 1: Analyze Current Setup

1. Check OpenCode version:
   ```bash
   opencode --version
   ```
   - Must be 1.14.41 or higher

2. Check if High Planner agent exists:
   ```bash
   ls ~/.config/opencode/agents/high-planner.md
   ```

3. Check if plugins directory exists:
   ```bash
   ls ~/.config/opencode/plugins/
   ```

### Phase 2: Install Plugin

1. Create plugins directory if missing:
   ```bash
   mkdir -p ~/.config/opencode/plugins
   ```

2. Download the plugin:
   ```bash
   curl -o ~/.config/opencode/plugins/plan-autopilot.js \
     https://raw.githubusercontent.com/yourusername/opencode-plan-autopilot/main/plugins/plan-autopilot.js
   ```

3. Verify plugin loaded:
   ```bash
   opencode
   # Look for: "[PlanAutopilot INFO] Plan Autopilot Plugin loaded"
   ```

### Phase 3: Update High Planner

1. Backup existing agent:
   ```bash
   cp ~/.config/opencode/agents/high-planner.md \
      ~/.config/opencode/agents/high-planner.md.backup
   ```

2. Read current agent file

3. Make these changes:
   - **Line ~17**: Change "The agent is strictly a planner and must NOT implement the plan" to allow implementation
   - **Add before final `---`**: Insert the entire "Autonomous Execution Mode" section from `agents/high-planner.md`

4. Save the file

### Phase 4: Configure Telegram

1. Guide user to create Telegram bot:
   - Open Telegram
   - Message @BotFather
   - Send `/newbot`
   - Get bot token

2. Guide user to get Chat ID:
   - Message @userinfobot
   - Note the ID number

3. Update plugin configuration:
   ```bash
   # Edit the plugin file
   sed -i 's/YOUR_BOT_TOKEN_HERE/actual-token/' ~/.config/opencode/plugins/plan-autopilot.js
   sed -i 's/YOUR_CHAT_ID_HERE/actual-chat-id/' ~/.config/opencode/plugins/plan-autopilot.js
   ```

### Phase 5: Test

1. Restart OpenCode
2. Switch to High Planner
3. Create a simple test plan:
   ```
   "Create a 2-phase test plan"
   ```
4. Start execution:
   ```
   "execute plan"
   ```
5. Verify:
   - Plugin logs appear
   - Phases execute automatically
   - plan.md updates
   - Telegram notification arrives

## Architecture

```
┌─────────────────────────────────────────┐
│  User Layer                             │
│  - "planı uygula" command               │
│  - Telegram notifications               │
├─────────────────────────────────────────┤
│  High Planner Agent (Hybrid)            │
│  - Planning Mode (default)              │
│  - Execution Mode ("planı uygula")      │
│  - Full tool access (write, edit, bash) │
├─────────────────────────────────────────┤
│  Plan Autopilot Plugin                  │
│  - session.idle hook (autonomous trigger│
│  - message.updated hook (pattern detect)│
│  - experimental.compacting hook (state) │
│  - plan.md parser                       │
│  - Telegram notifier                    │
├─────────────────────────────────────────┤
│  plan.md (Single Source of Truth)       │
│  - Execution State section              │
│  - Phase checklists                     │
│  - Error tracking                       │
└─────────────────────────────────────────┘
```

## Troubleshooting

### Plugin not loading
- Check syntax errors in the JS file
- Ensure file is in correct directory
- Restart OpenCode after changes

### Hook not firing
- Verify OpenCode version >= 1.14.41
- Check console logs for "Plan Autopilot Plugin loaded"
- Try `DEBUG = true` in plugin config

### Telegram notifications not working
- Verify bot token is correct
- Ensure you've messaged the bot first
- Check `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` values

### Agent doesn't enter execution mode
- Verify High Planner agent has been updated
- Ensure "Autonomous Execution Mode" section is present
- Check that user commands are recognized

### Plan.md not updating
- Ensure agent has `write: true` permission
- Check that plan.md exists in project root
- Verify Execution State section format

## How It Works

### The Magic Behind the Scenes

1. **User says "planı uygula"** → High Planner switches to Execution Mode
2. **Agent reads plan.md** → Parses Execution State and phases
3. **Agent implements first phase** → Writes code, edits files, runs commands
4. **Agent updates plan.md** → Marks phase as completed, updates state
5. **Agent writes "SONRAKİ_FAZ"** → Signals completion
6. **session.idle hook fires** → Plugin detects agent is idle
7. **Plugin reads plan.md** → Finds next pending phase
8. **Plugin sends prompt** → "Continue with next phase"
9. **Agent implements next phase** → Repeat until complete
10. **"TÜM_FAZLAR_TAMAMLANDI"** → Plugin sends Telegram completion notification

## Optional MCP Setup

The High Planner includes a **Research and Web Mode** that encourages verifying technology choices with current information. While the system works without MCPs, configuring these improves plan quality:

### Brave Search MCP

For web search capabilities during planning:

```json
{
  "mcp": {
    "brave_search": {
      "type": "local",
      "command": ["npx", "-y", "@brave/brave-search-mcp-server", "--transport", "stdio"],
      "environment": {
        "BRAVE_API_KEY": "your-api-key"
      }
    }
  }
}
```

**Get API Key:**
1. Visit [Brave Search API](https://brave.com/search/api/)
2. Sign up for free tier (2000 queries/month)
3. Copy your API key

### Playwright MCP

For browser automation and web page fetching:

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

### Why MCPs Are Optional

**Without MCPs:**
- High Planner still creates excellent plans
- Execution mode works fully autonomously
- Plugin functions normally
- Research is based on agent's training knowledge

**With MCPs:**
- Plans include current technology versions
- Documentation links are verified
- API limits and pricing are up-to-date
- Security recommendations are current

**Recommendation:** Start without MCPs. Add them later if you need enhanced research capabilities.

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built for [OpenCode CLI](https://opencode.ai)
- Inspired by the need for autonomous plan execution
- Thanks to the OpenCode team for the excellent plugin system

---

**Happy autonomous coding!** 🚀
