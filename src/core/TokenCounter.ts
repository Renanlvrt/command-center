/**
 * TokenCounter: Accumulates and tracks token usage across sessions.
 */

import logger from '@utils/logger';
import { TokenCounterError } from '@utils/errors';
import type { CostRecord } from '@utils/types';

export class TokenCounter {
  private sessionTokens: Map<string, { input: number; output: number }> = new Map();
  private costRecords: CostRecord[] = [];
  private inputPrice: number = 0.003; // per 1K tokens
  private outputPrice: number = 0.015; // per 1K tokens

  /**
   * Record tokens for a session.
   */
  recordTokens(sessionId: string, inputTokens: number, outputTokens: number): void {
    if (inputTokens < 0 || outputTokens < 0) {
      throw new TokenCounterError('Token count cannot be negative');
    }

    const current = this.sessionTokens.get(sessionId) || { input: 0, output: 0 };
    this.sessionTokens.set(sessionId, {
      input: current.input + inputTokens,
      output: current.output + outputTokens,
    });

    // Record for historical analysis
    const cost = this.calculateCost(inputTokens, outputTokens);
    this.costRecords.push({
      id: `cost-${Date.now()}`,
      sessionId,
      inputTokens,
      outputTokens,
      costUsd: cost,
      timestamp: new Date(),
    });

    logger.debug('Tokens recorded', { sessionId, inputTokens, outputTokens, cost });
  }

  /**
   * Get total tokens for a session.
   */
  getSessionTokens(sessionId: string): { input: number; output: number } {
    return this.sessionTokens.get(sessionId) || { input: 0, output: 0 };
  }

  /**
   * Get total cost for a session.
   */
  getSessionCost(sessionId: string): number {
    const tokens = this.sessionTokens.get(sessionId);
    if (!tokens) return 0;
    return this.calculateCost(tokens.input, tokens.output);
  }

  /**
   * Get all session costs.
   */
  getAllSessionCosts(): Map<string, number> {
    const costs = new Map<string, number>();
    this.sessionTokens.forEach((tokens, sessionId) => {
      costs.set(sessionId, this.calculateCost(tokens.input, tokens.output));
    });
    return costs;
  }

  /**
   * Get total cost across all sessions.
   */
  getTotalCost(): number {
    let total = 0;
    this.sessionTokens.forEach((tokens) => {
      total += this.calculateCost(tokens.input, tokens.output);
    });
    return total;
  }

  /**
   * Calculate cost from token counts.
   * @private
   */
  private calculateCost(inputTokens: number, outputTokens: number): number {
    return (inputTokens * this.inputPrice) / 1000 + (outputTokens * this.outputPrice) / 1000;
  }

  /**
   * Update API pricing (called daily).
   */
  updatePricing(inputPrice: number, outputPrice: number): void {
    this.inputPrice = inputPrice;
    this.outputPrice = outputPrice;
    logger.info('Pricing updated', { inputPrice, outputPrice });
  }

  /**
   * Reset all counters (on new day).
   */
  reset(): void {
    this.sessionTokens.clear();
    this.costRecords = [];
    logger.info('TokenCounter reset');
  }
}

export default TokenCounter;
