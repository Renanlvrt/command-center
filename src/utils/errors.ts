/**
 * Custom error classes for Sentry application.
 */

export class SentryError extends Error {
  constructor(message: string, public code: string = 'INTERNAL_ERROR') {
    super(message);
    this.name = 'SentryError';
  }
}

export class SessionLaunchError extends SentryError {
  constructor(public sessionId: string, message: string) {
    super(`Failed to launch session ${sessionId}: ${message}`, 'SESSION_LAUNCH_ERROR');
    this.name = 'SessionLaunchError';
  }
}

export class APIAuthError extends SentryError {
  constructor(public provider: string, message: string) {
    super(`Authentication failed for ${provider}: ${message}`, 'API_AUTH_ERROR');
    this.name = 'APIAuthError';
  }
}

export class BudgetExceededError extends SentryError {
  constructor(public spent: number, public budget: number) {
    super(
      `Budget exceeded: spent $${spent.toFixed(2)} of $${budget.toFixed(2)}`,
      'BUDGET_EXCEEDED',
    );
    this.name = 'BudgetExceededError';
  }
}

export class TokenCounterError extends SentryError {
  constructor(message: string) {
    super(message, 'TOKEN_COUNTER_ERROR');
    this.name = 'TokenCounterError';
  }
}

export class GitOperationError extends SentryError {
  constructor(message: string) {
    super(message, 'GIT_OPERATION_ERROR');
    this.name = 'GitOperationError';
  }
}

export class DatabaseError extends SentryError {
  constructor(message: string) {
    super(message, 'DATABASE_ERROR');
    this.name = 'DatabaseError';
  }
}
