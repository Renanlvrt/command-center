/**
 * Input validation utilities.
 */

import { SentryError } from './errors';

/**
 * Validate session ID format.
 */
export function validateSessionId(id: string): boolean {
  // eslint-disable-next-line no-useless-escape
  return /^[a-z0-9\-]{1,50}$/.test(id);
}

/**
 * Validate API key format (Claude API key starts with sk-ant-).
 */
export function validateApiKey(key: string): boolean {
  // eslint-disable-next-line no-useless-escape
  return /^sk-ant-[a-zA-Z0-9_\-]{40,}$/.test(key);
}

/**
 * Validate budget amount (must be positive).
 */
export function validateBudget(amount: number): boolean {
  return amount > 0 && amount < 100000; // Reasonable bounds
}

/**
 * Validate approval request within timeout.
 */
export function validateApprovalTimeout(createdAt: Date, timeoutSeconds: number): boolean {
  const now = new Date();
  const elapsedSeconds = (now.getTime() - createdAt.getTime()) / 1000;
  return elapsedSeconds <= timeoutSeconds;
}

/**
 * Validate session count doesn't exceed limit.
 */
export function validateSessionCount(count: number, maxSessions: number = 5): boolean {
  if (count > maxSessions) {
    throw new SentryError(
      `Cannot launch ${count} sessions. Maximum is ${maxSessions}`,
      'SESSION_LIMIT_EXCEEDED',
    );
  }
  return true;
}

/**
 * Sanitize user input to prevent injection.
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .substring(0, 10000); // Limit length
}
