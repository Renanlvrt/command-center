/**
 * Core data types for Claude Sentry.
 */

export interface Session {
  id: string;
  name: string;
  status: 'IDLE' | 'LAUNCHING' | 'READY' | 'ACTIVE' | 'PAUSED' | 'TERMINATING';
  createdAt: Date;
  updatedAt: Date;
  inputTokens: number;
  outputTokens: number;
  totalCost: number;
}

export interface SessionHealth {
  sessionId: string;
  cpuPercent: number;
  memoryMb: number;
  latencyMs: number;
  tokenRate: number; // tokens per second
  lastCheck: Date;
  isHealthy: boolean;
  alerts: string[];
}

export interface ApprovalRequest {
  id: string;
  sessionId: string;
  planText: string;
  createdAt: Date;
  expiresAt: Date;
  response?: 'APPROVED' | 'REJECTED' | 'AUTO_REJECT';
  responseAt?: Date;
}

export interface CostRecord {
  id: string;
  sessionId: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  timestamp: Date;
}

export interface DailyReport {
  date: string;
  totalSpend: number;
  sessionBreakdown: Map<string, number>;
  projectedMonthlySpend: number;
  budgetStatus: 'OK' | 'WARNING' | 'CRITICAL';
}

export interface SessionConfig {
  maxConcurrentSessions: number;
  healthCheckIntervalMs: number;
  latencyAlertThresholdMs: number;
  memoryTrendSampleCount: number;
  autoRestartOnFailure: boolean;
  sessionTimeoutMs: number;
}

export interface LocalLMConfig {
  endpoint: string;
  model: string;
  fallbackProvider: 'gemini' | 'claude';
  maxContextTokens: number;
  cachingEnabled: boolean;
}

export interface BudgetConfig {
  dailyBudgetUsd: number;
  monthlyBudgetUsd: number;
  alertPercentages: number[]; // [50, 80, 100, 110]
}
