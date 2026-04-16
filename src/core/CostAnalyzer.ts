/**
 * CostAnalyzer: Real-time token tracking, cost calculation, and budget alerts.
 */

import logger from '@utils/logger';
import type { CostRecord, DailyReport, BudgetConfig } from '@utils/types';

export class CostAnalyzer {
  private budgetConfig: BudgetConfig;
  private dailySpend: number = 0;
  private sessionCosts: Map<string, number> = new Map();
  private costHistory: CostRecord[] = [];

  constructor(budgetConfig: BudgetConfig) {
    this.budgetConfig = budgetConfig;
    logger.info('CostAnalyzer initialized', {
      dailyBudget: budgetConfig.dailyBudgetUsd,
      monthlyBudget: budgetConfig.monthlyBudgetUsd,
    });
  }

  /**
   * Record a cost transaction.
   */
  recordCost(cost: CostRecord): void {
    this.costHistory.push(cost);
    this.dailySpend += cost.costUsd;

    const sessionCost = this.sessionCosts.get(cost.sessionId) || 0;
    this.sessionCosts.set(cost.sessionId, sessionCost + cost.costUsd);

    logger.debug('Cost recorded', {
      sessionId: cost.sessionId,
      cost: cost.costUsd,
      dailyTotal: this.dailySpend,
    });
  }

  /**
   * Get today's total spend.
   */
  getDailySpend(): number {
    return this.dailySpend;
  }

  /**
   * Get cost per session.
   */
  getSessionCost(sessionId: string): number {
    return this.sessionCosts.get(sessionId) || 0;
  }

  /**
   * Get all session costs.
   */
  getAllSessionCosts(): Map<string, number> {
    return new Map(this.sessionCosts);
  }

  /**
   * Check if budget exceeded and return status.
   */
  checkBudgetStatus(): 'OK' | 'WARNING' | 'CRITICAL' {
    const percentUsed = (this.dailySpend / this.budgetConfig.dailyBudgetUsd) * 100;

    if (percentUsed >= 110) return 'CRITICAL';
    if (percentUsed >= 80) return 'WARNING';
    return 'OK';
  }

  /**
   * Get budget alerts that should be triggered.
   */
  getBudgetAlerts(): string[] {
    const alerts: string[] = [];
    const percentUsed = (this.dailySpend / this.budgetConfig.dailyBudgetUsd) * 100;

    for (const threshold of this.budgetConfig.alertPercentages) {
      if (percentUsed >= threshold && percentUsed < threshold + 1) {
        alerts.push(`Budget alert: ${percentUsed.toFixed(1)}% of daily budget used`);
      }
    }

    return alerts;
  }

  /**
   * Generate daily report.
   */
  generateDailyReport(): DailyReport {
    const projectedMonthly = this.dailySpend * 20; // 20 working days

    return {
      date: new Date().toISOString().split('T')[0],
      totalSpend: this.dailySpend,
      sessionBreakdown: this.sessionCosts,
      projectedMonthlySpend: projectedMonthly,
      budgetStatus: this.checkBudgetStatus(),
    };
  }

  /**
   * Detect spending anomalies (deviation from baseline).
   */
  detectAnomalies(baselineDaily: number): string[] {
    const deviation = ((this.dailySpend - baselineDaily) / baselineDaily) * 100;
    const anomalies: string[] = [];

    if (Math.abs(deviation) > 30) {
      anomalies.push(
        `Spending anomaly detected: ${deviation > 0 ? '+' : ''}${deviation.toFixed(1)}% from baseline`,
      );
    }

    return anomalies;
  }

  /**
   * Reset for new day.
   */
  resetDaily(): void {
    this.dailySpend = 0;
    this.sessionCosts.clear();
    this.costHistory = [];
    logger.info('Daily metrics reset');
  }

  /**
   * Export cost history.
   */
  exportHistory(): CostRecord[] {
    return [...this.costHistory];
  }
}

export default CostAnalyzer;
