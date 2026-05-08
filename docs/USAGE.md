# Usage Guide

Complete guide to using the Plan Autopilot system after installation.

## Table of Contents

- [Basic Workflow](#basic-workflow)
- [Commands](#commands)
- [Understanding plan.md](#understanding-planmd)
- [Monitoring Progress](#monitoring-progress)
- [Handling Errors](#handling-errors)
- [Advanced Usage](#advanced-usage)
- [Tips and Best Practices](#tips-and-best-practices)

## Basic Workflow

### 1. Create a Plan

Switch to High Planner and request a plan:

```
High Planner: "Plan a Flutter delivery app with map integration"
```

The agent will:
- Research requirements
- Create a multi-phase plan
- Save it as `plan.md` in your project root
- Include an Execution State section

### 2. Review the Plan

The agent will show you the plan. Review it and ask for changes if needed:

```
"Can you add a testing phase?"
"Make phase 2 more detailed"
```

### 3. Start Execution

Once satisfied, start autonomous execution:

```
"planı uygula"
```

Or any of these alternatives:
- `"uygula"`
- `"başla"`
- `"execute plan"`
- `"start execution"`

### 4. Monitor Progress

The agent will:
- Implement each phase automatically
- Update plan.md after each phase
- Send Telegram notifications on completion or errors
- Continue until all phases are done

### 5. Completion

When finished, you'll receive:
- A Telegram notification: "Tüm fazlar başarıyla tamamlandı!"
- Updated plan.md with all phases marked complete
- A summary of what was accomplished

## Commands

### User Commands

| Command | Purpose | When to Use |
|---------|---------|-------------|
| `planı uygula` | Start execution | After plan is ready |
| `uygula` | Start execution (shorthand) | After plan is ready |
| `başla` | Start execution (Turkish) | After plan is ready |
| `execute plan` | Start execution (English) | After plan is ready |
| `dur` | Stop execution | To pause/stop |
| `duraklat` | Pause execution | To pause/stop |
| `stop` | Stop execution | To pause/stop |
| `devam et` | Resume execution | After stopping or error |
| `continue` | Resume execution | After stopping or error |

### How Commands Work

1. **Starting Execution**
   - Agent reads plan.md
   - Sets Status to "running"
   - Finds first pending phase
   - Begins implementation

2. **Stopping Execution**
   - Sets Status to "paused"
   - Completes current action
   - Waits for user input

3. **Resuming**
   - Reads current plan.md state
   - Finds where it left off
   - Continues from next pending phase

## Understanding plan.md

### File Structure

```markdown
# Project Name - Plan

## Phase 1: Name
- [ ] Task 1 description
- [ ] Task 2 description
- **Status:** pending
- **Summary:** null

## Phase 2: Name
- [ ] Task 1 description
- [ ] Task 2 description
- **Status:** pending
- **Summary:** null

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

### Status Values

| Status | Meaning | Next Action |
|--------|---------|-------------|
| `pending` | Plan created, not started | User says "execute plan" |
| `running` | Execution in progress | Agent implements phases |
| `paused` | User stopped execution | User says "continue" |
| `completed` | All phases done | Nothing, plan is complete |
| `error` | Error occurred | User fixes error, says "continue" |

### Checkbox States

- `[ ]` - Pending (not started)
- `[~]` - In progress
- `[x]` - Completed

## Monitoring Progress

### During Execution

Watch for these indicators:

1. **Agent Messages**
   - "Implementing Phase 1: Foundation..."
   - "Phase 1 completed. SONRAKİ_FAZ: Phase 2"
   - "TÜM_FAZLAR_TAMAMLANDI"

2. **plan.md Updates**
   - Checkboxes change from `[ ]` to `[x]`
   - Phase Status changes to "completed"
   - Summary section populated
   - Execution State updates

3. **Telegram Notifications**
   - Phase start (optional)
   - Completion notification
   - Error alerts

### Checking Status

You can check the current status anytime:

```
"What's the current execution status?"
```

The agent will read plan.md and tell you:
- Current phase
- Completed phases
- Any errors

### File Watching

Monitor plan.md in real-time:

**Linux/macOS:**
```bash
watch -n 2 cat plan.md
```

**Windows:**
```powershell
while ($true) { Get-Content plan.md; Start-Sleep 2; Clear-Host }
```

## Handling Errors

### Types of Errors

1. **Phase Error**
   - Agent couldn't complete a task
   - Status set to "error"
   - Error details written to plan.md
   - Telegram notification sent

2. **Plugin Error**
   - Plugin couldn't trigger next phase
   - Max retries reached
   - Execution stops gracefully

3. **System Error**
   - OpenCode crash
   - Network issues
   - Tool failures

### Recovery Steps

1. **Check plan.md**
   ```bash
   cat plan.md
   ```
   Look at:
   - Status field
   - Error field
   - Last updated phase

2. **Fix the Issue**
   - If code error: Fix the code manually
   - If dependency: Install missing tools
   - If config: Update settings

3. **Resume Execution**
   ```
   "devam et"
   ```

4. **Reset if Needed**
   If you want to start over:
   ```
   "Reset the plan status to pending"
   ```

### Common Errors and Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "Max retries reached" | Plugin can't trigger next phase | Check OpenCode version, restart |
| "Permission denied" | Agent can't write files | Check file permissions |
| "Phase not found" | plan.md format incorrect | Recreate plan with proper format |
| "Tool not available" | Agent missing tool access | Update agent tools config |

## Advanced Usage

### Custom Plan Templates

Create reusable plan templates:

```markdown
# [Project Type] Template

## Phase 1: Setup
- [ ] Initialize project
- [ ] Install dependencies
- [ ] Configure environment
- **Status:** pending

## Phase 2: Core Features
- [ ] Implement feature 1
- [ ] Implement feature 2
- **Status:** pending

## Phase 3: Polish
- [ ] Add tests
- [ ] Documentation
- [ ] Final review
- **Status:** pending

---

## Execution State
- **Status:** pending
- **Current Phase:** null
- **Completed Phases:** []
- **Started At:** null
- **Completed At:** null
- **Last Updated:** null
- **Error:** null

## Phase Tracking
[...]
```

### Conditional Phases

Add conditions to phases:

```markdown
## Phase 3: Advanced Features (Optional)
- [ ] Feature A (if time permits)
- [ ] Feature B (if needed)
- **Status:** pending
- **Condition:** "Only if Phase 2 completed early"
```

### Parallel Phases

Note: True parallel execution is not supported, but you can structure plans for logical grouping:

```markdown
## Phase 2a: Frontend
## Phase 2b: Backend
```

### Integration with CI/CD

Add CI/CD phases:

```markdown
## Phase 5: Deployment
- [ ] Run tests
- [ ] Build project
- [ ] Deploy to staging
- [ ] Run integration tests
- [ ] Deploy to production
- **Status:** pending
```

## Tips and Best Practices

### Plan Design

1. **Keep phases focused**
   - Each phase should be 3-7 tasks
   - Tasks should be concrete and actionable
   - Avoid vague descriptions

2. **Order matters**
   - Put foundational work first
   - Group related tasks together
   - Consider dependencies

3. **Include validation**
   - Add testing/verification tasks
   - Include review checkpoints
   - Consider edge cases

### During Execution

1. **Don't interrupt unnecessarily**
   - Let the agent work autonomously
   - Only stop if something goes wrong
   - Trust the process

2. **Monitor via Telegram**
   - Enable notifications
   - Check your phone for updates
   - Only intervene on errors

3. **Review completed phases**
   - Check plan.md summaries
   - Verify outputs are correct
   - Provide feedback for next time

### After Completion

1. **Review the plan**
   - What worked well?
   - What could be improved?
   - Update templates accordingly

2. **Save successful plans**
   - Keep as templates for similar projects
   - Document lessons learned
   - Share with team

### Best Practices for AI Agents

If you're an AI agent helping a user:

1. **Always create Execution State**
   - Include it in every plan you create
   - Use proper format
   - Set initial status to "pending"

2. **Update after each phase**
   - Mark tasks as complete
   - Write phase summaries
   - Update Execution State

3. **Use completion markers**
   - Write "SONRAKİ_FAZ: [name]" when phase done
   - Write "TÜM_FAZLAR_TAMAMLANDI" when all done
   - Write "HATA_OLUŞTU: [details]" on errors

4. **Be autonomous**
   - Don't ask user for confirmation
   - Make decisions and proceed
   - Only stop on blocking errors

## Example Workflows

### Web Development Project

```
User: "Plan a React dashboard"
Agent: [Creates plan.md]
User: "planı uygula"
Agent: [Implements all phases]
User: [Receives Telegram: "Tamamlandı!"]
```

### Mobile App Project

```
User: "Plan a Flutter delivery app"
Agent: [Creates plan with map integration]
User: "execute plan"
Agent: [Implements phases over 2 hours]
User: [Receives Telegram notification]
```

### API Development

```
User: "Plan a Go REST API"
Agent: [Creates plan with endpoints]
User: "başla"
Agent: [Implements API]
[Error occurs]
User: [Receives Telegram error]
User: Fixes error
User: "devam et"
Agent: [Continues from where it left off]
```

## See Also

- [SETUP.md](SETUP.md) - Installation instructions
- [AGENT_GUIDE.md](AGENT_GUIDE.md) - Guide for AI agents
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Problem solving
- [examples/](../examples/) - Sample plans
