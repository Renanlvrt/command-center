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
        // Node 18+ native fetch
        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'llama3.2-vision',
                prompt: `You are an elite AI Architect and Prompt Engineer orchestrating coding agents. 
The user has issued this raw command: "${text}".
Expand this into an extremely detailed, step-by-step technical directive for a coding agent to execute. 
Focus on modularity, robust error handling, and exact technical implementation steps. 
Output ONLY the expanded prompt, absolutely nothing else.`,
                stream: false
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data && data.response) {
                finalPrompt = data.response;
                logger.info(`[Phase A] Local Prompt Engine synthesis complete. Injecting Llama structural instructions into base prompt.`);
            }
        } else {
             logger.error(`Ollama Local Core returned error ${response.status}. Falling back to raw prompt.`);
        }
    } catch (error) {
        logger.error(`Ollama daemon not reachable at 11434. Proceeding with un-optimized raw prompt.`);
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
    } else if (engine === 'llamatest') {
        logger.info(`[Llama Dry-Run] Bypassing native command execution. Executing dry-run structural validation.`);
        logger.info(`[llamatest-stdout]: \n\n${finalPrompt}\n\n`);
        logger.info(`[llamatest] dry-run complete with exit code 0`);
        return; // Break pipeline, do not spawn!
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
