/**
 * Configuration loader and secrets management.
 */

import path from 'path';
import os from 'os';
import logger from '@utils/logger';

interface SentryConfig {
  apiKey: string;
  localLmEndpoint: string;
  localLmModel: string;
  maxConcurrentSessions: number;
  dailyBudgetUsd: number;
  logLevel: string;
}

/**
 * Load configuration from environment and OS keychain.
 */
export async function loadConfig(): Promise<SentryConfig> {
  const apiKey = await loadApiKeyFromKeychain();
  const config: SentryConfig = {
    apiKey,
    localLmEndpoint: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    localLmModel: process.env.OLLAMA_MODEL || 'mistral:7b',
    maxConcurrentSessions: parseInt(process.env.MAX_SESSIONS || '5'),
    dailyBudgetUsd: parseFloat(process.env.DAILY_BUDGET || '25'),
    logLevel: process.env.LOG_LEVEL || 'info',
  };

  logger.info('Configuration loaded', { 
    localLmEndpoint: config.localLmEndpoint,
    maxConcurrentSessions: config.maxConcurrentSessions,
  });

  return config;
}

/**
 * Load Claude API key from OS keychain.
 */
async function loadApiKeyFromKeychain(): Promise<string> {
  // TODO: Implement platform-specific keychain access
  // For now, fall back to environment variable
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) {
    throw new Error(
      'CLAUDE_API_KEY not found. Set via environment or store in OS keychain.',
    );
  }
  return apiKey;
}

/**
 * Get config directory for Sentry.
 */
export function getConfigDirectory(): string {
  return path.join(os.homedir(), '.sentry');
}

export default loadConfig;
