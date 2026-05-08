# Troubleshooting Guide

Common issues and their solutions for the Plan Autopilot system.

## Table of Contents

- [Plugin Issues](#plugin-issues)
- [Agent Issues](#agent-issues)
- [plan.md Issues](#planmd-issues)
- [Telegram Issues](#telegram-issues)
- [Execution Issues](#execution-issues)
- [Performance Issues](#performance-issues)

## Plugin Issues

### Plugin Not Loading

**Symptoms:**
- No "Plan Autopilot Plugin loaded" message in OpenCode
- Plugin features not working

**Causes:**
1. File in wrong location
2. JavaScript syntax error
3. OpenCode version too old
4. File permissions issue

**Solutions:**

1. **Verify file location:**
   ```bash
   # Linux/macOS
   ls -la ~/.config/opencode/plugins/plan-autopilot.js
   
   # Windows
   Get-ChildItem $env:USERPROFILE\.config\opencode\plugins\plan-autopilot.js
   ```

2. **Check syntax:**
   ```bash
   node -c ~/.config/opencode/plugins/plan-autopilot.js
   ```
   If errors, redownload the file.

3. **Check OpenCode version:**
   ```bash
   opencode --version
   ```
   Must be 1.14.41 or higher.

4. **Check logs:**
   Look for JavaScript errors in OpenCode output.

### Plugin Loads But Hooks Don't Fire

**Symptoms:**
- Plugin loads but no autonomous execution
- plan.md not being read

**Causes:**
1. Hook names changed in newer OpenCode version
2. Session ID not detected
3. Agent name mismatch

**Solutions:**

1. **Enable debug mode:**
   Edit plugin and set:
   ```javascript
   const DEBUG = true;
   ```
   Check logs for "Plan status:" messages.

2. **Verify hook names:**
   Check OpenCode documentation for current hook names.

3. **Check agent name:**
   The plugin checks for "high-planner" agent. Verify your agent name matches.

## Agent Issues

### Agent Won't Enter Execution Mode

**Symptoms:**
- User says "execute plan" but agent doesn't start implementing
- Agent says "I cannot implement plans"

**Causes:**
1. Purpose line not updated
2. Autonomous Execution Mode section missing
3. Agent file not saved
4. OpenCode not restarted

**Solutions:**

1. **Verify purpose line:**
   ```bash
   grep -n "strictly a planner" ~/.config/opencode/agents/high-planner.md
   ```
   If found, the update wasn't applied.

2. **Check for Execution Mode section:**
   ```bash
   grep -n "Autonomous Execution Mode" ~/.config/opencode/agents/high-planner.md
   ```
   Should return line numbers.

3. **Restart OpenCode:**
   Close completely and reopen.

4. **Reapply changes:**
   Follow [AGENT_GUIDE.md](AGENT_GUIDE.md) Phase 4.

### Agent Starts Executing But Stops After First Phase

**Symptoms:**
- First phase completes
- Agent doesn't continue to next phase
- plan.md updated but execution stops

**Causes:**
1. Plugin not detecting completion marker
2. session.idle hook not firing
3. plan.md parse error

**Solutions:**

1. **Check completion marker:**
   Verify agent writes "SONRAKİ_FAZ" in response.

2. **Enable debug logging:**
   Set `DEBUG = true` in plugin.
   Check if "Triggering next phase:" appears in logs.

3. **Check plan.md format:**
   Verify phases have proper checkbox format:
   ```markdown
   ### Phase 2: Name
   - [ ] Task 1
   - **Status:** pending
   ```

### Agent Asks for Confirmation During Execution

**Symptoms:**
- Agent asks "Should I proceed?" or "Is this correct?"
- Execution pauses waiting for user input

**Causes:**
1. Agent instructions not clear enough
2. Agent's personality/prompt conflicting
3. Complex decision needed

**Solutions:**

1. **Remind agent of instructions:**
   ```
   "You are autonomous. Do not ask for confirmation. Proceed with your best judgment."
   ```

2. **Update agent prompt:**
   Add to High Planner:
   ```markdown
   - You are autonomous - do not ask user for confirmation during execution unless absolutely necessary
   - Prefer making progress over perfect decisions
   ```

3. **Handle edge cases:**
   Some decisions genuinely need user input. Agent should make reasonable assumptions and note them in plan.md.

## plan.md Issues

### plan.md Not Created

**Symptoms:**
- Agent creates plan but no plan.md file appears
- File not found errors

**Causes:**
1. Agent doesn't have write permission
2. Wrong directory
3. Agent not instructed to create file

**Solutions:**

1. **Check agent tools:**
   Verify agent has `write: true` in its config.

2. **Check working directory:**
   ```bash
   pwd
   ls -la
   ```
   Ensure you're in project root.

3. **Ask agent explicitly:**
   ```
   "Create the plan as plan.md in the project root"
   ```

### plan.md Missing Execution State

**Symptoms:**
- Plan created but no Execution State section
- Plugin can't parse plan

**Causes:**
1. Agent didn't include it
2. Wrong format
3. Section in wrong location

**Solutions:**

1. **Ask agent to add it:**
   ```
   "Please add the Execution State section to plan.md"
   ```

2. **Verify agent instructions:**
   Ensure agent has the "plan.md State Format" section in its prompt.

3. **Add manually:**
   ```markdown
   ---
   
   ## Execution State
   
   - **Status:** pending
   - **Current Phase:** null
   - **Completed Phases:** []
   - **Started At:** null
   - **Completed At:** null
   - **Last Updated:** null
   - **Error:** null
   ```

### plan.md Parse Errors

**Symptoms:**
- Plugin can't read plan status
- "Plan status: undefined" in logs
- Phases not found

**Causes:**
1. Non-standard format
2. Missing sections
3. Encoding issues

**Solutions:**

1. **Verify format:**
   Follow the standard format from [USAGE.md](USAGE.md).

2. **Check encoding:**
   ```bash
   file plan.md
   ```
   Should be UTF-8.

3. **Recreate plan:**
   Ask agent to create a new plan with proper format.

## Telegram Issues

### No Notifications Received

**Symptoms:**
- Execution completes but no Telegram message
- Errors occur but no alert

**Causes:**
1. Bot token incorrect
2. Chat ID wrong
3. User hasn't messaged bot
4. Network issue
5. Plugin not configured

**Solutions:**

1. **Test manually:**
   ```bash
   curl -X POST "https://api.telegram.org/bot<TOKEN>/sendMessage" \
     -H "Content-Type: application/json" \
     -d '{"chat_id":"<CHAT_ID>","text":"Test"}'
   ```

2. **Verify bot token:**
   - Check with BotFather: `/token`
   - Ensure no extra spaces

3. **Verify chat ID:**
   - Message @userinfobot
   - Check it's your ID, not bot's ID

4. **Start bot conversation:**
   - Search for your bot in Telegram
   - Send `/start` or any message

5. **Check plugin config:**
   ```javascript
   const TELEGRAM_BOT_TOKEN = "actual-token-here";
   const TELEGRAM_CHAT_ID = "actual-chat-id-here";
   ```

### Bot Not Responding

**Symptoms:**
- Can't find bot in Telegram
- Bot doesn't reply

**Causes:**
1. Bot deleted
2. Bot blocked
3. Wrong username

**Solutions:**

1. **Check with BotFather:**
   Send `/mybots` to see your bots.

2. **Unblock if needed:**
   Telegram Settings > Privacy > Blocked Users

3. **Recreate bot:**
   If deleted, create new one with BotFather.

## Execution Issues

### Execution Stops Unexpectedly

**Symptoms:**
- Agent stops mid-phase
- No error message
- Status stays "running"

**Causes:**
1. OpenCode crash
2. Session timeout
3. Token limit reached
4. User stopped accidentally

**Solutions:**

1. **Check status:**
   ```bash
   cat plan.md | grep "Status:"
   ```

2. **Resume execution:**
   ```
   "devam et"
   ```

3. **Check logs:**
   Look for error messages in OpenCode output.

4. **If stuck:**
   Manually set status to "paused" and then resume:
   ```
   "Set plan status to paused"
   "devam et"
   ```

### Same Phase Executed Multiple Times

**Symptoms:**
- Phase 1 completes
- Phase 1 starts again
- Loop detected

**Causes:**
1. plan.md not updated
2. Checkbox not marked
3. Plugin trigger issue

**Solutions:**

1. **Check plan.md:**
   Verify phase is marked `[x]` and status is "completed".

2. **Manual update:**
   ```markdown
   ### Phase 1: Name
   - [x] Task 1
   - [x] Task 2
   - **Status:** completed
   ```

3. **Restart:**
   If loop persists, stop and restart execution.

### Max Retries Reached

**Symptoms:**
- "Max retries reached for phase" error
- Execution stops

**Causes:**
1. Phase keeps failing
2. Plugin can't trigger next phase
3. Agent not responding

**Solutions:**

1. **Check phase status:**
   Is the phase actually complete but not marked?

2. **Manual trigger:**
   Tell agent to continue:
   ```
   "Continue with Phase 2"
   ```

3. **Increase retry limit:**
   Edit plugin:
   ```javascript
   const MAX_RETRY_COUNT = 5; // Increase from 3
   ```

### Error State Not Recovering

**Symptoms:**
- Status stuck on "error"
- Can't resume execution

**Causes:**
1. Error not cleared
2. plan.md needs manual fix

**Solutions:**

1. **Clear error:**
   Edit plan.md:
   ```markdown
   - **Status:** paused
   - **Error:** null
   ```

2. **Fix underlying issue:**
   Address the actual error first.

3. **Resume:**
   ```
   "devam et"
   ```

## Performance Issues

### Slow Execution

**Symptoms:**
- Phases take very long
- Agent seems stuck

**Causes:**
1. Complex phases
2. Large codebase
3. Network issues
4. Token limit approaching

**Solutions:**

1. **Break down phases:**
   Make phases smaller and more focused.

2. **Monitor token usage:**
   Watch for compacting events.

3. **Check network:**
   Ensure stable internet connection.

### High Memory Usage

**Symptoms:**
- System slows down
- OpenCode becomes unresponsive

**Causes:**
1. Large plan.md
2. Many completed phases
3. Plugin state accumulation

**Solutions:**

1. **Archive old plans:**
   ```bash
   mv plan.md plan-archive-2024-01-01.md
   ```

2. **Clear plugin state:**
   Restart OpenCode to clear session Map.

3. **Optimize plan:**
   Remove unnecessary details from completed phases.

## Getting Help

If none of these solutions work:

1. **Check logs:**
   - OpenCode console output
   - Plugin debug logs (enable DEBUG = true)
   - System logs

2. **Gather information:**
   - OpenCode version
   - Plugin version
   - plan.md content
   - Error messages
   - Steps to reproduce

3. **Open an issue:**
   - GitHub Issues: [your-repo-url]/issues
   - Include all gathered information
   - Use the bug report template

4. **Community:**
   - OpenCode Discord: https://opencode.ai/discord
   - Mention you're using Plan Autopilot

## Prevention

To avoid issues:

1. **Keep backups:**
   ```bash
   cp plan.md plan.md.backup.$(date +%Y%m%d)
   ```

2. **Test first:**
   Use small test plans before big projects.

3. **Monitor:**
   Watch execution and check Telegram.

4. **Update:**
   Keep plugin and OpenCode updated.

5. **Document:**
   Note any customizations you make.
