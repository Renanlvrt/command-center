/**
 * CostAnalyzer unit tests.
 */

import CostAnalyzer from '@core/CostAnalyzer';
import type { BudgetConfig, CostRecord } from '@utils/types';

describe('CostAnalyzer', () => {
  let analyzer: CostAnalyzer;
  const mockConfig: BudgetConfig = {
    dailyBudgetUsd: 25.0,
    monthlyBudgetUsd: 500.0,
    alertPercentages: [50, 80, 100, 110],
  };

  beforeEach(() => {
    analyzer = new CostAnalyzer(mockConfig);
  });

  describe('recordCost', () => {
    it('should accumulate costs across sessions', () => {
      const cost1: CostRecord = {
        id: 'cost-1',
        sessionId: 'session-1',
        inputTokens: 1000,
        outputTokens: 500,
        costUsd: 5.0,
        timestamp: new Date(),
      };

      const cost2: CostRecord = {
        id: 'cost-2',
        sessionId: 'session-2',
        inputTokens: 2000,
        outputTokens: 1000,
        costUsd: 10.0,
        timestamp: new Date(),
      };

      analyzer.recordCost(cost1);
      analyzer.recordCost(cost2);

      expect(analyzer.getDailySpend()).toBe(15.0);
      expect(analyzer.getSessionCost('session-1')).toBe(5.0);
      expect(analyzer.getSessionCost('session-2')).toBe(10.0);
    });
  });

  describe('checkBudgetStatus', () => {
    it('should return OK when under 80%', () => {
      const cost: CostRecord = {
        id: 'cost-1',
        sessionId: 'session-1',
        inputTokens: 1000,
        outputTokens: 500,
        costUsd: 10.0,
        timestamp: new Date(),
      };

      analyzer.recordCost(cost);
      expect(analyzer.checkBudgetStatus()).toBe('OK');
    });

    it('should return WARNING at 80%+', () => {
      const cost: CostRecord = {
        id: 'cost-1',
        sessionId: 'session-1',
        inputTokens: 1000,
        outputTokens: 500,
        costUsd: 20.0,
        timestamp: new Date(),
      };

      analyzer.recordCost(cost);
      expect(analyzer.checkBudgetStatus()).toBe('WARNING');
    });

    it('should return CRITICAL at 110%+', () => {
      const cost: CostRecord = {
        id: 'cost-1',
        sessionId: 'session-1',
        inputTokens: 1000,
        outputTokens: 500,
        costUsd: 28.0,
        timestamp: new Date(),
      };

      analyzer.recordCost(cost);
      expect(analyzer.checkBudgetStatus()).toBe('CRITICAL');
    });
  });

  describe('generateDailyReport', () => {
    it('should generate accurate report', () => {
      const cost: CostRecord = {
        id: 'cost-1',
        sessionId: 'session-1',
        inputTokens: 1000,
        outputTokens: 500,
        costUsd: 5.0,
        timestamp: new Date(),
      };

      analyzer.recordCost(cost);
      const report = analyzer.generateDailyReport();

      expect(report.totalSpend).toBe(5.0);
      expect(report.projectedMonthlySpend).toBe(100.0); // 5 * 20
      expect(report.budgetStatus).toBe('OK');
    });
  });

  describe('detectAnomalies', () => {
    it('should detect spending spikes', () => {
      const cost: CostRecord = {
        id: 'cost-1',
        sessionId: 'session-1',
        inputTokens: 1000,
        outputTokens: 500,
        costUsd: 25.0,
        timestamp: new Date(),
      };

      analyzer.recordCost(cost);
      const anomalies = analyzer.detectAnomalies(5.0); // Baseline

      expect(anomalies.length).toBeGreaterThan(0);
      expect(anomalies[0]).toContain('anomaly');
    });
  });
});
