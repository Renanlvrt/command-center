/**
 * HealthMonitor unit tests.
 */

import HealthMonitor from '@core/HealthMonitor';
import type { SessionHealth } from '@utils/types';

describe('HealthMonitor', () => {
  let monitor: HealthMonitor;

  beforeEach(() => {
    monitor = new HealthMonitor();
  });

  describe('recordHealth', () => {
    it('should record health metrics', () => {
      const health: SessionHealth = {
        sessionId: 'session-1',
        cpuPercent: 45.0,
        memoryMb: 250,
        latencyMs: 1500,
        tokenRate: 100,
        lastCheck: new Date(),
        isHealthy: true,
        alerts: [],
      };

      monitor.recordHealth(health);
      const history = monitor.getHistory('session-1');

      expect(history).toHaveLength(1);
      expect(history[0].cpuPercent).toBe(45.0);
    });
  });

  describe('getHealthScore', () => {
    it('should calculate health score', () => {
      const health: SessionHealth = {
        sessionId: 'session-1',
        cpuPercent: 30.0,
        memoryMb: 200,
        latencyMs: 1000,
        tokenRate: 100,
        lastCheck: new Date(),
        isHealthy: true,
        alerts: [],
      };

      monitor.recordHealth(health);
      const score = monitor.getHealthScore('session-1');

      expect(score).toBeGreaterThan(70);
    });

    it('should deduct for high latency', () => {
      const health: SessionHealth = {
        sessionId: 'session-1',
        cpuPercent: 30.0,
        memoryMb: 200,
        latencyMs: 6000, // Over threshold
        tokenRate: 100,
        lastCheck: new Date(),
        isHealthy: true,
        alerts: [],
      };

      monitor.recordHealth(health);
      const score = monitor.getHealthScore('session-1');

      expect(score).toBeLessThan(80);
    });
  });

  describe('detectMemoryLeak', () => {
    it('should detect upward memory trend', () => {
      // Add 10+ samples with increasing memory
      for (let i = 0; i < 12; i++) {
        const health: SessionHealth = {
          sessionId: 'session-1',
          cpuPercent: 30.0,
          memoryMb: 200 + i * 5, // Increasing
          latencyMs: 1000,
          tokenRate: 100,
          lastCheck: new Date(),
          isHealthy: true,
          alerts: [],
        };
        monitor.recordHealth(health);
      }

      expect(monitor.detectMemoryLeak('session-1')).toBe(true);
    });
  });

  describe('isHealthy', () => {
    it('should return healthy status', () => {
      const health: SessionHealth = {
        sessionId: 'session-1',
        cpuPercent: 30.0,
        memoryMb: 200,
        latencyMs: 1000,
        tokenRate: 100,
        lastCheck: new Date(),
        isHealthy: true,
        alerts: [],
      };

      monitor.recordHealth(health);
      expect(monitor.isHealthy('session-1')).toBe(true);
    });
  });
});
