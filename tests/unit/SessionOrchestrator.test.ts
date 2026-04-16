/**
 * SessionOrchestrator unit tests.
 */

import SessionOrchestrator from '@core/SessionOrchestrator';
import type { SessionConfig } from '@utils/types';

describe('SessionOrchestrator', () => {
  let orchestrator: SessionOrchestrator;
  const mockConfig: SessionConfig = {
    maxConcurrentSessions: 5,
    healthCheckIntervalMs: 5000,
    latencyAlertThresholdMs: 5000,
    memoryTrendSampleCount: 60,
    autoRestartOnFailure: true,
    sessionTimeoutMs: 3600000,
  };

  beforeEach(() => {
    orchestrator = new SessionOrchestrator(mockConfig);
  });

  afterEach(() => {
    orchestrator.terminate();
  });

  describe('launch', () => {
    it('should launch exactly N sessions in parallel', async () => {
      const sessionIds = ['backend', 'frontend', 'docs'];
      const sessions = await orchestrator.launch(sessionIds);

      expect(sessions).toHaveLength(3);
      expect(sessions.every((s) => s.status === 'READY')).toBe(true);
    });

    it('should reject if >5 sessions requested', async () => {
      const sessionIds = ['s1', 's2', 's3', 's4', 's5', 's6'];

      await expect(orchestrator.launch(sessionIds)).rejects.toThrow(
        'Cannot launch 6 sessions. Maximum is 5',
      );
    });

    it('should initialize sessions with correct metadata', async () => {
      const sessions = await orchestrator.launch(['test-session']);

      expect(sessions[0].id).toBe('test-session');
      expect(sessions[0].status).toBe('READY');
      expect(sessions[0].inputTokens).toBe(0);
      expect(sessions[0].outputTokens).toBe(0);
    });
  });

  describe('pause/resume', () => {
    it('should pause an active session', async () => {
      await orchestrator.launch(['test']);
      orchestrator.pause('test');

      const session = orchestrator.getSession('test');
      expect(session?.status).toBe('PAUSED');
    });

    it('should resume a paused session', async () => {
      await orchestrator.launch(['test']);
      orchestrator.pause('test');
      orchestrator.resume('test');

      const session = orchestrator.getSession('test');
      expect(session?.status).toBe('READY');
    });

    it('should throw error on pause unknown session', () => {
      expect(() => orchestrator.pause('unknown')).toThrow('Session not found');
    });
  });

  describe('getActiveSessions', () => {
    it('should return all launched sessions', async () => {
      await orchestrator.launch(['s1', 's2']);
      const active = orchestrator.getActiveSessions();

      expect(active).toHaveLength(2);
      expect(active.map((s) => s.id)).toEqual(['s1', 's2']);
    });

    it('should return empty array if no sessions', () => {
      const active = orchestrator.getActiveSessions();
      expect(active).toHaveLength(0);
    });
  });
});
