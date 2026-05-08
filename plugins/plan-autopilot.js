/**
 * Plan Autopilot Plugin for OpenCode CLI
 * 
 * Enables High Planner agent to autonomously execute all phases in plan.md
 * until completion. Handles state persistence, compacting recovery, and
 * Telegram notifications for errors/completion.
 * 
 * Location: ~/.config/opencode/plugins/plan-autopilot.js
 * Version: 1.0.0
 */

// ==================== CONFIGURATION ====================
// TELEGRAM CONFIG - UPDATE THESE VALUES
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "8557467975:AAGP0ijmIfVKUr_XoyeMBFkvmMYd55QpOpI";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "7549362106";

// PLUGIN CONFIG
const PLAN_FILE = "plan.md";
const MAX_RETRY_COUNT = 3;
const DEBUG = true; // Set to false in production

// ==================== STATE MANAGEMENT ====================
const sessions = new Map();

function getState(sessionId) {
  let state = sessions.get(sessionId);
  if (!state) {
    state = {
      isExecuting: false,
      currentPhase: null,
      lastTrigger: null,
      retryCount: 0,
      notificationSent: false,
    };
    sessions.set(sessionId, state);
  }
  return state;
}

function log(message, level = "info") {
  if (DEBUG || level === "error" || level === "warn") {
    const timestamp = new Date().toISOString();
    console.log(`[PlanAutopilot ${level.toUpperCase()} ${timestamp}] ${message}`);
  }
}

// ==================== TELEGRAM NOTIFICATIONS ====================
async function sendTelegramNotification(message, parseMode = "HTML") {
  if (TELEGRAM_BOT_TOKEN === "YOUR_BOT_TOKEN_HERE" || TELEGRAM_CHAT_ID === "YOUR_CHAT_ID_HERE") {
    log("Telegram not configured. Skipping notification.", "warn");
    return false;
  }

  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: parseMode,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }

    log("Telegram notification sent successfully");
    return true;
  } catch (error) {
    log(`Failed to send Telegram notification: ${error.message}`, "error");
    return false;
  }
}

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

function formatCompletionNotification(projectName, totalPhases, startTime, endTime) {
  const duration = startTime && endTime 
    ? Math.round((new Date(endTime) - new Date(startTime)) / 60000)
    : null;
  const durationText = duration ? `${Math.floor(duration / 60)}s ${duration % 60}dk` : "Bilinmiyor";

  return `
<b>Plan Autopilot - Tamamlandı</b>

Proje: ${projectName}
Tüm fazlar başarıyla tamamlandı!

Toplam faz: ${totalPhases}
Süre: ${durationText}
  `.trim();
}

// ==================== PLAN.MD PARSER ====================
function parsePlanMd(content) {
  if (!content) return null;

  const result = {
    status: "pending",
    currentPhase: null,
    completedPhases: [],
    phases: [],
    error: null,
  };

  try {
    // Parse Execution State section
    const execStateMatch = content.match(/## Execution State\s*\n([\s\S]*?)(?=\n## |\n---\s*\n|$)/);
    if (execStateMatch) {
      const execState = execStateMatch[1];
      
      const statusMatch = execState.match(/\*\*Status:\*\*\s*(\w+)/);
      if (statusMatch) result.status = statusMatch[1].toLowerCase();
      
      const currentPhaseMatch = execState.match(/\*\*Current Phase:\*\*\s*(.+)/);
      if (currentPhaseMatch) result.currentPhase = currentPhaseMatch[1].trim();
      
      const completedMatch = execState.match(/\*\*Completed Phases:\*\*\s*(.+)/);
      if (completedMatch) {
        const phases = completedMatch[1].trim();
        if (phases && phases !== "[]" && phases !== "null") {
          result.completedPhases = phases
            .replace(/[\[\]"']/g, "")
            .split(",")
            .map(p => p.trim())
            .filter(p => p);
        }
      }

      const errorMatch = execState.match(/\*\*Error:\*\*\s*(.+)/);
      if (errorMatch && errorMatch[1].trim() !== "null") {
        result.error = errorMatch[1].trim();
      }
    }

    // Parse phases
    const phaseMatches = content.matchAll(/### (Phase \d+:[^\n]+)\n([\s\S]*?)(?=### Phase \d+:|## |\n---\s*\n|$)/g);
    for (const match of phaseMatches) {
      const phaseName = match[1].trim();
      const phaseContent = match[2];
      
      const tasks = [];
      const taskMatches = phaseContent.matchAll(/- \[([ x~])\]\s*(.+)/g);
      for (const taskMatch of taskMatches) {
        tasks.push({
          completed: taskMatch[1] === "x",
          inProgress: taskMatch[1] === "~",
          text: taskMatch[2].trim(),
        });
      }

      const statusMatch = phaseContent.match(/\*\*Status:\*\*\s*(\w+)/);
      const phaseStatus = statusMatch ? statusMatch[1].toLowerCase() : "pending";

      result.phases.push({
        name: phaseName,
        tasks,
        status: phaseStatus,
        allCompleted: tasks.length > 0 && tasks.every(t => t.completed),
        hasPending: tasks.some(t => !t.completed && !t.inProgress),
      });
    }

    return result;
  } catch (error) {
    log(`Error parsing plan.md: ${error.message}`, "error");
    return null;
  }
}

function findNextPhase(plan) {
  if (!plan || !plan.phases) return null;
  
  for (const phase of plan.phases) {
    if (!phase.allCompleted && phase.status !== "completed") {
      return phase;
    }
  }
  return null;
}

function allPhasesComplete(plan) {
  if (!plan || !plan.phases || plan.phases.length === 0) return false;
  return plan.phases.every(p => p.allCompleted || p.status === "completed");
}

// ==================== MAIN PLUGIN ====================
export const PlanAutopilot = async ({ client, project, directory, worktree }) => {
  log("Plan Autopilot Plugin loaded");

  return {
    // Event hook for lifecycle management
    event: async ({ event }) => {
      const sessionId = event.properties?.sessionID || event.properties?.session_id;
      if (!sessionId) return;
      
      if (event.type === "session.created") {
        log(`Session created: ${sessionId}`);
        sessions.set(sessionId, {
          isExecuting: false,
          currentPhase: null,
          lastTrigger: null,
          retryCount: 0,
          notificationSent: false,
        });
      }
      
      if (event.type === "session.deleted") {
        log(`Session deleted: ${sessionId}`);
        sessions.delete(sessionId);
      }
    },

    // Core autonomous execution hook
    "session.idle": async (input, output) => {
      const sessionId = input.sessionID || input.session_id;
      if (!sessionId) return;
      
      const state = getState(sessionId);
      
      try {
        // Check if current agent is high-planner
        // Note: This check may vary based on OpenCode version
        // Fallback: always check plan.md regardless of agent
        
        // Read plan.md from current project directory
        const planPath = `${directory}/${PLAN_FILE}`;
        let planContent;
        
        try {
          const readResult = await client.file.read({ query: { path: planPath } });
          planContent = readResult.data?.content;
        } catch (e) {
          // plan.md not found - nothing to execute
          return;
        }

        if (!planContent) return;

        const plan = parsePlanMd(planContent);
        if (!plan) return;

        log(`Plan status: ${plan.status}, Phases: ${plan.phases.length}, Completed: ${plan.completedPhases.length}`);

        // Check if execution should be active
        if (plan.status !== "running") {
          // If status is error and we haven't notified, send notification
          if (plan.status === "error" && !state.notificationSent) {
            const projectName = project?.name || "Unknown Project";
            const message = formatErrorNotification(
              projectName,
              plan.currentPhase,
              plan.error || "Unknown error"
            );
            await sendTelegramNotification(message);
            state.notificationSent = true;
          }
          return;
        }

        // Check if all phases are complete
        if (allPhasesComplete(plan)) {
          log("All phases complete. Sending completion notification.");
          
          if (!state.notificationSent) {
            const projectName = project?.name || "Unknown Project";
            const message = formatCompletionNotification(
              projectName,
              plan.phases.length,
              null,
              new Date().toISOString()
            );
            await sendTelegramNotification(message);
            state.notificationSent = true;
          }
          return;
        }

        // Find next pending phase
        const nextPhase = findNextPhase(plan);
        if (!nextPhase) {
          log("No pending phases found, but not all complete. Waiting.");
          return;
        }

        // Loop prevention
        if (state.lastTrigger === nextPhase.name) {
          state.retryCount++;
          if (state.retryCount >= MAX_RETRY_COUNT) {
            log(`Max retries reached for phase: ${nextPhase.name}. Stopping.`, "warn");
            
            // Update plan.md to error state
            const errorMsg = `Max retries (${MAX_RETRY_COUNT}) reached for phase: ${nextPhase.name}`;
            await client.session.prompt({
              path: { id: sessionId },
              body: {
                noReply: true,
                parts: [{
                  type: "text",
                  text: `The Plan Autopilot Plugin has reached max retries for phase "${nextPhase.name}". Please check plan.md and continue manually if needed.`
                }]
              }
            });
            return;
          }
        } else {
          state.retryCount = 0;
        }

        state.lastTrigger = nextPhase.name;
        state.currentPhase = nextPhase.name;
        state.isExecuting = true;

        log(`Triggering next phase: ${nextPhase.name} (retry: ${state.retryCount})`);

        // Trigger the next phase via prompt
        await client.session.prompt({
          path: { id: sessionId },
          body: {
            parts: [{
              type: "text",
              text: `Continue plan execution. The next pending phase is: "${nextPhase.name}". 

Please implement this phase completely. When done:
1. Update plan.md to mark this phase as completed
2. Update Execution State section
3. If there are more phases, write "SONRAKİ_FAZ: [next phase name]"
4. If this was the last phase, write "TÜM_FAZLAR_TAMAMLANDI"`
            }]
          }
        });

      } catch (error) {
        log(`Error in session.idle hook: ${error.message}`, "error");
      }
    },

    // Monitor assistant messages for completion patterns
    "message.updated": async ({ event }) => {
      const sessionId = event.properties?.sessionID || event.properties?.session_id;
      if (!sessionId) return;

      try {
        const message = event.properties?.message;
        if (!message || message.role !== "assistant") return;

        const content = JSON.stringify(message.content || "");
        
        // Check for completion patterns
        if (content.includes("TÜM_FAZLAR_TAMAMLANDI")) {
          log("Completion pattern detected in assistant message");
          
          const state = getState(sessionId);
          if (!state.notificationSent) {
            const projectName = project?.name || "Unknown Project";
            const message = formatCompletionNotification(projectName, 0, null, new Date().toISOString());
            await sendTelegramNotification(message);
            state.notificationSent = true;
          }
        }

        // Check for error patterns
        if (content.includes("HATA_OLUŞTU")) {
          log("Error pattern detected in assistant message");
          
          const state = getState(sessionId);
          if (!state.notificationSent) {
            const errorMatch = content.match(/HATA_OLUŞTU:\s*(.+)/);
            const errorMsg = errorMatch ? errorMatch[1] : "Unknown error";
            const projectName = project?.name || "Unknown Project";
            const message = formatErrorNotification(projectName, state.currentPhase, errorMsg);
            await sendTelegramNotification(message);
            state.notificationSent = true;
          }
        }

      } catch (error) {
        log(`Error in message.updated hook: ${error.message}`, "error");
      }
    },

    // Preserve state during compaction
    "experimental.session.compacting": async (input, output) => {
      const sessionId = input.sessionID || input.session_id;
      if (!sessionId) return;

      const state = getState(sessionId);
      
      output.context.push(`
## Preserved Plan Autopilot State
The Plan Autopilot Plugin is managing autonomous execution.
Current execution state:
- Is Executing: ${state.isExecuting}
- Current Phase: ${state.currentPhase || "None"}
- Last Trigger: ${state.lastTrigger || "None"}
- Retry Count: ${state.retryCount}

IMPORTANT: After compaction, the plugin will re-read plan.md from disk 
to determine the next action. Ensure plan.md is up to date.
`);

      log("State preserved in compaction context");
    },

    // Handle user stop attempts
    stop: async (input) => {
      const sessionId = input.sessionID || input.session_id;
      if (!sessionId) return;

      const state = getState(sessionId);
      
      if (state.isExecuting) {
        log("User attempted to stop during execution. Allowing stop.");
        state.isExecuting = false;
        // State remains in sessions Map for potential resume
      }
    },
  };
};

export default PlanAutopilot;