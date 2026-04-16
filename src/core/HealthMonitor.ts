/**
 * HealthMonitor: Detects memory leaks, latency spikes, and token anomalies.
 */

import logger from '@utils/logger';
import type { SessionHealth } from '@utils/types';

export class HealthMonitor {
  private healthHistory: Map<string, SessionHealth[]> = new Map();
  private latencyThresholdMs: number = 5000;
  private maxSamples: number = 60; // 5 minute window at 5s intervals

  /**
   * Record health metrics for a session.
   */
  recordHealth(health: SessionHealth): void {
    if (!this.healthHistory.has(health.sessionId)) {
      this.healthHistory.set(health.sessionId, []);
    }

    const history = this.healthHistory.get(health.sessionId)!;
    history.push(health);

    // Keep only recent samples
    if (history.length > this.maxSamples) {
      history.shift();
    }

    logger.debug('Health recorded', {
      sessionId: health.sessionId,
      cpu: health.cpuPercent,
      memory: health.memoryMb,
      latency: health.latencyMs,
    });
  }

  /**
   * Detect memory leak pattern.
   */
  detectMemoryLeak(sessionId: string): boolean {
    const history = this.healthHistory.get(sessionId) || [];
    if (history.length < 10) return false; // Need enough samples

    // Check if memory trending upward
    const recent = history.slice(-10);
    let increasingCount = 0;

    for (let i = 1; i < recent.length; i++) {
      if (recent[i].memoryMb > recent[i - 1].memoryMb) {
        increasingCount++;
      }
    }

    // If 8+ of last 10 samples show increase, likely a leak
    return increasingCount >= 8;
  }

  /**
   * Detect latency spike.
   */
  detectLatencySpike(sessionId: string): boolean {
    const history = this.healthHistory.get(sessionId) || [];
    if (history.length === 0) return false;

    const latest = history[history.length - 1];
    return latest.latencyMs > this.latencyThresholdMs;
  }

  /**
   * Get health score (0-100) for a session.
   */
  getHealthScore(sessionId: string): number {
    const history = this.healthHistory.get(sessionId) || [];
    if (history.length === 0) return 100;

    const latest = history[history.length - 1];
    let score = 100;

    // Deduct for high CPU
    if (latest.cpuPercent > 80) score -= 20;
    else if (latest.cpuPercent > 50) score -= 10;

    // Deduct for high latency
    if (latest.latencyMs > this.latencyThresholdMs) score -= 25;
    else if (latest.latencyMs > 3000) score -= 10;

    // Deduct for memory leak
    if (this.detectMemoryLeak(sessionId)) score -= 30;

    return Math.max(0, score);
  }

  /**
   * Get all alerts for a session.
   */
  getAlerts(sessionId: string): string[] {
    const alerts: string[] = [];
    const history = this.healthHistory.get(sessionId) || [];

    if (history.length === 0) return alerts;

    const latest = history[history.length - 1];

    if (this.detectMemoryLeak(sessionId)) {
      alerts.push('⚠️ Potential memory leak detected');
    }

    if (this.detectLatencySpike(sessionId)) {
      alerts.push(`⚠️ High latency: ${latest.latencyMs}ms`);
    }

    if (latest.cpuPercent > 80) {
      alerts.push(`⚠️ High CPU usage: ${latest.cpuPercent.toFixed(1)}%`);
    }

    return alerts;
  }

  /**
   * Get memory trend (MB/minute).
   */
  getMemoryTrend(sessionId: string): number {
    const history = this.healthHistory.get(sessionId) || [];
    if (history.length < 2) return 0;

    const oldest = history[0];
    const newest = history[history.length - 1];
    
    const memoryTrend = (newest.memoryMb - oldest.memoryMb) / history.length;
    return memoryTrend;
  }

  /**
   * Check if session is healthy.
   */
  isHealthy(sessionId: string): boolean {
    return this.getHealthScore(sessionId) >= 70 && !this.detectMemoryLeak(sessionId);
  }

  /**
   * Get health history for a session.
   */
  getHistory(sessionId: string): SessionHealth[] {
    return this.healthHistory.get(sessionId) || [];
  }

  /**
   * Clear history for a session (on reset).
   */
  clearHistory(sessionId: string): void {
    this.healthHistory.delete(sessionId);
    logger.debug('Health history cleared', { sessionId });
  }
}

export default HealthMonitor;
