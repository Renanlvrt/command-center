/**
 * ClaudeAPI: Wrapper for Claude API interactions.
 */

import { default as Anthropic } from '@anthropic-ai/sdk';
import logger from '@utils/logger';
import { APIAuthError } from '@utils/errors';

export class ClaudeAPI {
  private client: Anthropic;
  private model: string = 'claude-3-5-sonnet-20241022';

  constructor(apiKey: string) {
    try {
      this.client = new Anthropic({ apiKey });
      logger.info('ClaudeAPI initialized');
    } catch (err) {
      throw new APIAuthError('Claude', 'Failed to initialize Anthropic client');
    }
  }

  /**
   * Send a message to Claude.
   */
  async sendMessage(
    sessionId: string,
    messages: Array<{ role: string; content: string }>,
  ): Promise<{ content: string; inputTokens: number; outputTokens: number }> {
    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 4096,
        messages: messages as Anthropic.Messages.MessageParam[],
      });

      if (response.content[0].type !== 'text') {
        throw new Error('Unexpected response type');
      }

      return {
        content: response.content[0].text,
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      };
    } catch (err) {
      logger.error('Claude API error', { sessionId, error: err });
      throw err;
    }
  }

  /**
   * Get current token usage.
   */
  async getTokenUsage(): Promise<{ available: number; used: number }> {
    // This would require additional API access not yet available
    logger.debug('Token usage query (not yet implemented)');
    return { available: 1000000, used: 0 };
  }

  /**
   * Test connection.
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'test' }],
      });

      return response.id ? true : false;
    } catch (err) {
      logger.error('Claude connection test failed', { error: err });
      return false;
    }
  }
}

export default ClaudeAPI;
