/**
 * TokenCounter unit tests.
 */

import TokenCounter from '@core/TokenCounter';

describe('TokenCounter', () => {
  let counter: TokenCounter;

  beforeEach(() => {
    counter = new TokenCounter();
  });

  describe('recordTokens', () => {
    it('should accumulate tokens for a session', () => {
      counter.recordTokens('session-1', 100, 50);
      counter.recordTokens('session-1', 200, 75);

      const tokens = counter.getSessionTokens('session-1');
      expect(tokens.input).toBe(300);
      expect(tokens.output).toBe(125);
    });

    it('should reject negative token counts', () => {
      expect(() => counter.recordTokens('session-1', -100, 50)).toThrow(
        'Token count cannot be negative',
      );
    });

    it('should track multiple sessions independently', () => {
      counter.recordTokens('session-1', 100, 50);
      counter.recordTokens('session-2', 200, 75);

      expect(counter.getSessionTokens('session-1')).toEqual({ input: 100, output: 50 });
      expect(counter.getSessionTokens('session-2')).toEqual({ input: 200, output: 75 });
    });
  });

  describe('getSessionCost', () => {
    it('should calculate cost correctly', () => {
      counter.recordTokens('session-1', 1000, 1000);
      const cost = counter.getSessionCost('session-1');

      // (1000 * 0.003 / 1000) + (1000 * 0.015 / 1000) = 0.003 + 0.015 = 0.018
      expect(cost).toBeCloseTo(0.018, 5);
    });

    it('should return 0 for unknown session', () => {
      expect(counter.getSessionCost('unknown')).toBe(0);
    });
  });

  describe('getTotalCost', () => {
    it('should sum costs across all sessions', () => {
      counter.recordTokens('session-1', 1000, 1000);
      counter.recordTokens('session-2', 1000, 1000);

      const total = counter.getTotalCost();
      expect(total).toBeCloseTo(0.036, 5); // 0.018 * 2
    });
  });

  describe('updatePricing', () => {
    it('should update pricing and recalculate costs', () => {
      counter.recordTokens('session-1', 1000, 1000);
      let cost = counter.getSessionCost('session-1');
      expect(cost).toBeCloseTo(0.018, 5);

      counter.updatePricing(0.01, 0.02);
      cost = counter.getSessionCost('session-1');
      expect(cost).toBeCloseTo(0.03, 5); // (1000 * 0.01 / 1000) + (1000 * 0.02 / 1000)
    });
  });

  describe('reset', () => {
    it('should clear all accumulated tokens', () => {
      counter.recordTokens('session-1', 100, 50);
      counter.reset();

      expect(counter.getSessionTokens('session-1')).toEqual({ input: 0, output: 0 });
      expect(counter.getTotalCost()).toBe(0);
    });
  });
});
