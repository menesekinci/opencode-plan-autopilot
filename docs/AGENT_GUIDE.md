# AI Agent Installation Guide

> **For AI Agents**: If you are an AI agent (like OpenCode, Claude, etc.) and your user wants to install the Plan Autopilot system, follow this guide exactly.

## Your Mission

Help the user install and configure the Plan Autopilot plugin and update their High Planner agent to enable autonomous plan execution.

## Prerequisites Check

Before starting, verify:

1. **OpenCode Version**
   ```bash
   opencode --version
   ```
   - Must be 1.14.41 or higher
   - If not, suggest updating: `npm install -g opencode@latest`

2. **User's Goal**
   - Confirm they want autonomous plan execution
   - Confirm they have Telegram for notifications (optional but recommended)

3. **MCP Servers (Optional)**
   The High Planner includes a **Research and Web Mode** that uses MCP servers for enhanced research. Check if user has these configured:
   
   ```bash
   cat ~/.config/opencode/opencode.json | grep -A 5 "mcp"
   ```
   
   **Recommended MCPs (optional):**
   - `brave_search` - For web search during planning
   - `playwright` - For browser automation
   
   **If user doesn't have MCPs:**
   - System works fully without them
   - Plans will be based on agent's training knowledge
   - Ask if they want to add MCPs for enhanced research
   - If yes, help them configure (see MCP Setup section at end)
   - If no, proceed without MCPs

## Step-by-Step Installation

### Phase 1: Prepare Environment

**Action:** Create necessary directories and backup existing files.

```bash
# Create plugins directory if missing
mkdir -p ~/.config/opencode/plugins

# Backup High Planner agent
cp ~/.config/opencode/agents/high-planner.md ~/.config/opencode/agents/high-planner.md.backup.$(date +%Y%m%d)
```

**Verification:** Confirm directories exist.

### Phase 2: Install Plugin

**Action:** Download and install the Plan Autopilot plugin.

**Option A: From this repo (if cloned)**
```bash
# Assuming repo is cloned in current directory
cp plugins/plan-autopilot.js ~/.config/opencode/plugins/
```

**Option B: Download directly**
```bash
curl -o ~/.config/opencode/plugins/plan-autopilot.js \
  https://raw.githubusercontent.com/yourusername/opencode-plan-autopilot/main/plugins/plan-autopilot.js
```

**Verification:** Check file exists.
```bash
ls -la ~/.config/opencode/plugins/plan-autopilot.js
```

### Phase 3: Read Current High Planner

**Action:** Read the user's current High Planner agent file.

```bash
cat ~/.config/opencode/agents/high-planner.md
```

**What to look for:**
- Current purpose/description
- Tool permissions (write, edit, bash, etc.)
- Existing sections and structure
- Any customizations the user has made

**Important:** Preserve all existing functionality. Only ADD the autonomous execution capabilities.

### Phase 4: Update High Planner

**Action:** Make surgical changes to the agent file.

#### Change 1: Update Purpose (Required)

Find this exact text:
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

#### Change 2: Add Autonomous Execution Section (Required)

At the **end** of the file (before any final `---` separator), add:

```markdown
---

# Autonomous Execution Mode

## Activation Commands
When user says any of these, switch to execution mode:
- "planı uygula"
- "uygula"
- "başla"
- "execute plan"
- "start execution"

## Deactivation Commands
When user says any of these, stop execution:
- "dur"
- "duraklat"
- "stop"
- "pause"

## Execution Protocol
1. Read plan.md from project root
2. Find the "Execution State" section
3. If Status is "pending" → set to "running"
4. Find the first pending phase (unchecked checkbox [ ])
5. Implement that phase completely (write code, edit files, run commands, test)
6. When phase is complete:
   a. Update plan.md: mark phase as [x] completed
   b. Add phase summary to plan.md (what was done, outputs, decisions)
   c. Update Execution State (Current Phase, Completed Phases, Last Updated)
   d. If next phase exists, write in your response: "SONRAKİ_FAZ: [Phase Name]"
   e. If all phases complete, write: "TÜM_FAZLAR_TAMAMLANDI" and set Status to "completed"
7. Continue to next phase automatically (repeat from step 4)

## Important Rules for Execution Mode
- You have FULL tool access - use write, edit, bash, read freely
- Update plan.md after EVERY phase completion (this is critical for state persistence)
- If you encounter an error that blocks execution:
  a. Set Status to "error" in plan.md
  b. Write the error details to plan.md
  c. Write in response: "HATA_OLUŞTU: [error description]"
  d. STOP execution and wait for user intervention
- Never implement the same phase twice (check plan.md to verify)
- After compacting/session interruption: re-read plan.md and continue from where you left off
- You are autonomous - do not ask user for confirmation during execution unless absolutely necessary
- Prefer making progress over perfect decisions. If blocked, try alternative approaches

## plan.md State Format
When creating plans, ALWAYS include this section at the end:

```markdown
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

### Phase 1: Name
- [ ] Task 1
- [ ] Task 2
- **Status:** pending
- **Summary:** null
```

## Telegram Notification Integration
When in execution mode, the Plan Autopilot Plugin will automatically send Telegram notifications for:
- Phase completion (optional)
- All phases completed
- Errors that stop execution

You do NOT need to handle Telegram notifications yourself - the plugin manages this. Focus on implementation.
```

**Important Notes:**
- Preserve ALL existing sections of the agent
- Only modify the purpose line and add the new section
- Do not remove any existing rules or workflows

### Phase 5: Configure Telegram (Optional but Recommended)

**Action:** Guide user to set up Telegram notifications.

#### Step 5a: Create Telegram Bot

Tell the user:
1. Open Telegram on your phone
2. Search for **@BotFather**
3. Send `/newbot`
4. Give the bot a name and username
5. Copy the token provided

#### Step 5b: Get Chat ID

Tell the user:
1. Search for **@userinfobot**
2. Start the bot
3. Note your User ID

#### Step 5c: Update Plugin

**Action:** Update the plugin with actual values.

Read current plugin file, find these lines:
```javascript
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "YOUR_BOT_TOKEN_HERE";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "YOUR_CHAT_ID_HERE";
```

Replace with user's actual values:
```javascript
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "123456789:ABCdef...";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "12345678";
```

### Phase 6: Verify Installation

**Action:** Test the installation.

```bash
# Restart OpenCode
opencode
```

**Look for:**
- Plugin load message: `[PlanAutopilot INFO] Plan Autopilot Plugin loaded`
- No JavaScript errors
- OpenCode starts normally

### Phase 7: Test with Simple Plan

**Action:** Create a simple test plan to verify everything works.

1. Switch to High Planner
2. Say: "Create a 2-phase test plan for setting up a basic project"
3. Verify plan includes Execution State section
4. Say: "execute plan"
5. Verify execution starts
6. Wait for completion or check logs

**Expected Behavior:**
- Agent implements first phase
- Updates plan.md
- Continues to second phase
- Sends Telegram notification (if configured)

## Common Issues for Agents

### Issue 1: Plugin Not Loading

**Symptoms:** No "Plan Autopilot Plugin loaded" message

**Diagnosis:**
```bash
# Check syntax
node -c ~/.config/opencode/plugins/plan-autopilot.js

# Check location
ls ~/.config/opencode/plugins/
```

**Solution:**
- Fix syntax errors
- Ensure correct file path
- Restart OpenCode

### Issue 2: Agent Won't Enter Execution Mode

**Symptoms:** Agent says "I cannot implement plans, I'm a planner"

**Diagnosis:**
- Check if purpose line was updated
- Verify "Autonomous Execution Mode" section exists
- Check if agent has write permissions

**Solution:**
- Re-apply changes from Phase 4
- Ensure `write: true` in agent tools config
- Restart OpenCode

### Issue 3: plan.md Not Created with Execution State

**Symptoms:** Plan created but missing Execution State section

**Diagnosis:**
- Agent may not have read the new instructions
- Instructions may not be in correct location

**Solution:**
- Verify agent file was saved correctly
- Check that instructions are in agent's context
- Ask agent to re-read its instructions

### Issue 4: Telegram Not Working

**Symptoms:** No notifications received

**Diagnosis:**
```bash
# Test manually
curl -X POST "https://api.telegram.org/bot<TOKEN>/sendMessage" \
  -H "Content-Type: application/json" \
  -d '{"chat_id":"<CHAT_ID>","text":"Test"}'
```

**Solution:**
- Verify token and chat ID
- Ensure user messaged bot first
- Check network connectivity

## Verification Checklist

Before telling the user installation is complete, verify:

- [ ] Plugin file exists in correct location
- [ ] High Planner agent updated correctly
- [ ] Purpose line changed to allow implementation
- [ ] Autonomous Execution Mode section added
- [ ] OpenCode restarted successfully
- [ ] Plugin loaded without errors
- [ ] Telegram configured (if applicable)
- [ ] Test plan created successfully
- [ ] Test plan includes Execution State
- [ ] Agent recognizes "execute plan" command

## Post-Installation Instructions for User

After installation is complete, tell the user:

1. **How to create a plan:**
   ```
   "Plan a [project type]"
   ```

2. **How to execute:**
   ```
   "planı uygula" or "execute plan"
   ```

3. **How to stop:**
   ```
   "dur" or "stop"
   ```

4. **How to resume:**
   ```
   "devam et" or "continue"
   ```

5. **What to expect:**
   - Agent will implement phases automatically
   - plan.md will update after each phase
   - Telegram notifications on completion/errors
   - Compacting won't lose progress

## Example Conversation Flow

**User:** "I want to install the Plan Autopilot system"

**You (Agent):**
"I'll help you install the Plan Autopilot system. Let me start by checking your setup and then install the plugin."

[Follow Phase 1-6 above]

**You (Agent):**
"Installation complete! Here's a quick test - let me create a simple 2-phase plan and execute it to verify everything works."

[Create test plan, execute it]

**You (Agent):**
"Perfect! The system is working. You can now:
1. Create plans with High Planner
2. Say 'planı uygula' to execute them autonomously
3. Receive Telegram notifications on completion

Would you like me to create a real plan for your project now?"

## Important Reminders

1. **Always backup** before making changes
2. **Preserve existing functionality** - only add, don't remove
3. **Test thoroughly** before declaring success
4. **Document changes** made to user's system
5. **Provide rollback instructions** in case of issues

## Rollback Instructions

If something goes wrong, restore from backup:

```bash
# Restore High Planner
cp ~/.config/opencode/agents/high-planner.md.backup.[DATE] ~/.config/opencode/agents/high-planner.md

# Remove plugin
rm ~/.config/opencode/plugins/plan-autopilot.js

# Restart OpenCode
opencode
```

## Optional: MCP Setup for Enhanced Research

If the user wants to add MCP servers for better research capabilities during planning:

### Check Current MCPs

```bash
cat ~/.config/opencode/opencode.json | jq '.mcp'
```

### Add Brave Search MCP

1. Help user get API key from https://brave.com/search/api/
2. Add to `~/.config/opencode/opencode.json`:

```json
{
  "mcp": {
    "brave_search": {
      "type": "local",
      "command": ["npx", "-y", "@brave/brave-search-mcp-server", "--transport", "stdio"],
      "environment": {
        "BRAVE_API_KEY": "user-api-key"
      }
    }
  }
}
```

### Add Playwright MCP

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

### When to Suggest MCPs

**Suggest adding MCPs if:**
- User's project involves modern/fast-changing technology
- User needs current API documentation or pricing
- User wants the best possible plan quality
- User already has MCPs configured for other purposes

**Don't push MCPs if:**
- User wants a simple setup
- User's project is well-documented/stable technology
- User explicitly wants minimal configuration

### MCP Cost Considerations

| MCP | Free Tier | Paid Tier |
|-----|-----------|-----------|
| Brave Search | 2000 queries/month | $3 per 1000 queries |
| Playwright | Unlimited | Free |

**Note:** Restart OpenCode after adding MCPs.

## See Also

- [SETUP.md](SETUP.md) - Detailed setup for manual installation
- [USAGE.md](USAGE.md) - How to use the system
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Common issues and solutions
