/**
 * Formatter utility tests.
 */

import {
  formatTokens,
  formatCost,
  formatDuration,
  formatPercent,
  formatMemory,
  formatDate,
} from '@utils/formatters';

describe('Formatters', () => {
  describe('formatTokens', () => {
    it('should format large token counts', () => {
      expect(formatTokens(1_500_000)).toBe('1.5M');
      expect(formatTokens(1_500)).toBe('1.5K');
      expect(formatTokens(500)).toBe('500');
    });
  });

  describe('formatCost', () => {
    it('should format USD costs with 2 decimals', () => {
      expect(formatCost(1.5)).toBe('$1.50');
      expect(formatCost(25)).toBe('$25.00');
      expect(formatCost(0.01)).toBe('$0.01');
    });
  });

  describe('formatDuration', () => {
    it('should format seconds correctly', () => {
      expect(formatDuration(45)).toBe('45s');
      expect(formatDuration(125)).toBe('2m 5s');
      expect(formatDuration(3665)).toBe('1h 1m');
    });
  });

  describe('formatPercent', () => {
    it('should format percentages with 2 decimals', () => {
      expect(formatPercent(45.6789)).toBe('45.68%');
      expect(formatPercent(100)).toBe('100.00%');
    });
  });

  describe('formatMemory', () => {
    it('should format memory sizes', () => {
      expect(formatMemory(1_073_741_824)).toBe('1.00 GB');
      expect(formatMemory(1_048_576)).toBe('1.00 MB');
      expect(formatMemory(1024)).toBe('1.00 KB');
      expect(formatMemory(512)).toBe('512 B');
    });
  });

  describe('formatDate', () => {
    it('should format ISO dates to readable strings', () => {
      const result = formatDate('2024-04-16T14:53:48Z');
      expect(result).toMatch(/Apr 16, \d{1,2}:\d{2} (AM|PM)/);
    });
  });
});
