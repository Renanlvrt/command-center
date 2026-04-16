/**
 * SessionOrchestrator: Manages multiple concurrent Claude sessions.
 */

import { v4 as uuid } from 'uuid';
import logger from '../utils/logger';
import { SessionLaunchError, SentryError } from '../utils/errors';
import { validateSessionCount } from '../utils/validators';
import type { Session, SessionConfig } from '../utils/types';
import { spawn } from 'child_process';
import path from 'path';
import { PromptPayload } from '../shared/ipc/channels';

export class SessionOrchestrator {
  private sessions: Map<string, Session> = new Map();
  private config: SessionConfig;
  private healthCheckIntervals: Map<string, NodeJS.Timeout> = new Map();

  constructor(config: SessionConfig) {
    this.config = config;
    logger.info('SessionOrchestrator initialized', { maxSessions: config.maxConcurrentSessions });
  }

  /**
   * Launch N concurrent Claude sessions.
   * @param sessionIds Array of unique session IDs (optional, will generate if not provided)
   * @returns Array of initialized Session objects
   * @throws SessionLaunchError if any session fails
   */
  async launch(sessionIds?: string[]): Promise<Session[]> {
    // Generate session IDs if not provided
    const ids = sessionIds || [uuid(), uuid()];
    
    try {
      // Validate session count
      validateSessionCount(ids.length, this.config.maxConcurrentSessions);

      // Create sessions in parallel
      const sessionPromises = ids.map((id) => this.initializeSession(id));
      const sessions = await Promise.all(sessionPromises);

      // Store and return
      sessions.forEach((session) => {
        this.sessions.set(session.id, session);
        this.startHealthMonitoring(session.id);
      });

      logger.info('Sessions launched successfully', {
        count: sessions.length,
        sessionIds: ids,
      });

      return sessions;
    } catch (err) {
      logger.error('Session launch failed', { error: err, sessionIds: ids });
      // Cleanup partial sessions
      this.terminate();
      throw err;
    }
  }

  /**
   * Initialize a single session.
   * @private
   */
  private async initializeSession(id: string): Promise<Session> {
    try {
      const session: Session = {
        id,
        name: id,
        status: 'LAUNCHING',
        createdAt: new Date(),
        updatedAt: new Date(),
        inputTokens: 0,
        outputTokens: 0,
        totalCost: 0,
      };

      // Simulate Claude API initialization
      // TODO: Replace with actual Claude API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      session.status = 'READY';
      session.updatedAt = new Date();

      logger.debug('Session initialized', { sessionId: id });
      return session;
    } catch (err) {
      throw new SessionLaunchError(id, err instanceof Error ? err.message : 'Unknown error');
    }
  }

  /**
   * Start health monitoring for a session.
   * @private
   */
  private startHealthMonitoring(sessionId: string): void {
    const interval = setInterval(() => {
      // TODO: Implement health check
    }, this.config.healthCheckIntervalMs);

    this.healthCheckIntervals.set(sessionId, interval);
  }

  /**
   * Pause a session.
   */
  pause(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new SentryError(`Session not found: ${sessionId}`, 'SESSION_NOT_FOUND');
    }
    session.status = 'PAUSED';
    session.updatedAt = new Date();
    logger.info('Session paused', { sessionId });
  }

  /**
   * Resume a paused session.
   */
  resume(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new SentryError(`Session not found: ${sessionId}`, 'SESSION_NOT_FOUND');
    }
    if (session.status !== 'PAUSED') {
      throw new SentryError(`Cannot resume session in ${session.status} state`, 'INVALID_STATE');
    }
    session.status = 'READY';
    session.updatedAt = new Date();
    logger.info('Session resumed', { sessionId });
  }

  /**
   * Terminate all sessions and cleanup.
   */
  terminate(): void {
    // Stop health monitoring
    this.healthCheckIntervals.forEach((interval) => clearInterval(interval));
    this.healthCheckIntervals.clear();

    // Clear sessions
    this.sessions.clear();
    logger.info('All sessions terminated');
  }

  /**
   * Translates the Ghost UI Prompt Command into native subprocess executions.
   */
  async submitPrompt(payload: PromptPayload): Promise<void> {
    const { text, targetId, engine, model, imagePath } = payload;
    
    // Resolve directory
    const targetCwd = targetId === 'root' 
        ? process.cwd() 
        : path.resolve(process.cwd(), targetId === 'frontend' ? 'src/ui' : targetId === 'backend' ? 'src/core' : 'src/main');
    
    logger.info(`Dispatching tactical payload to [${engine}] targeting module context: ${targetCwd}`);

    let finalPrompt = text;

    // Phase A: Covert Prompt Optimization (Token Bouncer Paradigm)
    logger.info(`Targeting local Ollama API (Llama 3.2 Vision) for prompt structural synthesis...`);
    try {
        // Smart Model Switching: Use 3B for text (fast), 11B for images (slow)
        const bouncerModel = imagePath ? 'llama3.2-vision' : 'llama3.2';
        logger.info(`Orchestrating [${bouncerModel}] stream...`);

        const response = await fetch('http://127.0.0.1:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: bouncerModel,
                prompt: `### ROLE: SENTRY DISPATCH ARCHITECT
Translate the user's raw intent into a structured multi-agent orchestration dispatch. 
Your goal is to clarify ambiguity and organize work into logical node buckets without prescribing specific code or file paths.

### RAW INTENT:
"${text}"

### OUTPUT STRUCTURE:
1. MISSION OVERVIEW: A technical executive summary of the request.
2. NODE DISPATCH:
   - [FRONTEND NODE]: Clear directives for UI changes, styling, and React state logic.
   - [BACKEND NODE]: Clear directives for native Electron main process logic, IPC, and system resources.
   - [ORCHESTRATION NODE]: Instructions for how these nodes should communicate.
3. CONSTRAINTS: Safety guidelines and edge cases to consider.

### RULES:
- DO NOT provide specific code snippets or CSS blocks.
- DO NOT provide exact file paths unless the user explicitly mentioned them.
- FOCUS exclusively on the "What" (intent) and "Where" (conceptual area), not the "How" (implementation).
- OUTPUT IN MARKDOWN. NO CONVERSATIONAL FILLER.`,
                stream: true // Enable real-time feedback
            })
        });
        
        if (response.ok && response.body) {
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let accumulatedResponse = "";

            if (engine === 'llamatest') {
                const border = "=".repeat(80);
                process.stdout.write(`\n${border}\n[LLAMA BOUNCER - ARCHITECTURAL SYNTHESIS]\n${border}\n\n`);
            }

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n').filter(l => l.trim());

                for (const line of lines) {
                    try {
                        const json = JSON.parse(line);
                        if (json.response) {
                            accumulatedResponse += json.response;
                            // Stream directly to terminal for real-time psychological feedback
                            process.stdout.write(json.response);
                        }
                    } catch (e) {
                         // Partials can sometimes break JSON.parse if the buffer splits mid-object
                    }
                }
            }

            finalPrompt = accumulatedResponse;

            if (engine === 'llamatest') {
                const border = "=".repeat(80);
                process.stdout.write(`\n\n${border}\n[END SYNTHESIS]\n${border}\n`);
                logger.info(`[llamatest] dry-run complete with exit code 0`);
                return;
            }

            logger.info(`[Phase A] Local Prompt Engine synthesis complete.`);
        }
    } catch (error) {
        logger.error(`Ollama daemon not reachable at 127.0.0.1. Proceeding with un-optimized raw prompt.`);
    }

    // Phase B: Native Execution Spawning
    logger.info(`[Phase B] Spawning worker: ${engine} connected to ${model}`);
    
    let command = '';
    let args: string[] = [];

    if (engine === 'antigravity') {
        command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
        args = ['antigravity', finalPrompt, '--model', model];
        
        if (imagePath) {
            logger.info(`Appending vision target directly into the Antigravity execution hook.`);
            args.push('--image', imagePath);
        }

    } else if (engine === 'copilot') {
        command = process.platform === 'win32' ? 'github-copilot-cli.cmd' : 'github-copilot-cli';
        args = [finalPrompt];
        // Copilot CLI does not natively support --image flags in standard usage, 
        // but if it is aliased to another orchestrator, the image path would go here.
        if (imagePath) {
             logger.warn(`Image attached, but the base Github Copilot CLI may not support direct local file vision endpoints.`);
        }
    }

    const agentProcess = spawn(command, args, {
        cwd: targetCwd,
        shell: false 
    });

    agentProcess.stdout.on('data', (data) => {
        logger.debug(`[${engine}-stdout]: ${data.toString()}`);
    });

    agentProcess.stderr.on('data', (data) => {
        logger.error(`[${engine}-stderr]: ${data.toString()}`);
    });

    agentProcess.on('close', (code) => {
        logger.info(`[${engine}] terminated with exit code ${code}`);
    });
  }

  /**
   * Get all active sessions.
   */
  getActiveSessions(): Session[] {
    return Array.from(this.sessions.values());
  }

  /**
   * Get session by ID.
   */
  getSession(sessionId: string): Session | undefined {
    return this.sessions.get(sessionId);
  }
}

export default SessionOrchestrator;
