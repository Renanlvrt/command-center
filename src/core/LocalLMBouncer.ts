/**
 * LocalLMBouncer: Preprocesses prompts using local LLM to optimize tokens.
 */

import axios from 'axios';
import logger from '@utils/logger';
import { SentryError } from '@utils/errors';
import type { LocalLMConfig } from '@utils/types';

export class LocalLMBouncer {
  private config: LocalLMConfig;
  private cache: Map<string, string> = new Map();
  private cacheTimestamps: Map<string, number> = new Map();
  private readonly CACHE_TTL_MS = 3600000; // 1 hour

  constructor(config: LocalLMConfig) {
    this.config = config;
    logger.info('LocalLMBouncer initialized', {
      endpoint: config.endpoint,
      model: config.model,
      fallback: config.fallbackProvider,
    });
  }

  /**
   * Optimize a prompt by removing redundancy and compressing.
   */
  async optimizePrompt(prompt: string): Promise<string> {
    try {
      // Check cache first
      const cached = this.getCached(prompt);
      if (cached) {
        logger.debug('Returning cached optimization');
        return cached;
      }

      // Call local LLM
      const optimized = await this.invokeLocalLLM(
        `Compress this prompt to essential information only, remove redundancy:\n\n${prompt}`,
      );

      // Cache result
      this.setCached(prompt, optimized);
      return optimized;
    } catch (err) {
      logger.warn('Prompt optimization failed, returning original', { error: err });
      return prompt;
    }
  }

  /**
   * Parse image to Markdown (placeholder - actual implementation would use OCR).
   */
  async parseImage(imagePath: string): Promise<string> {
    try {
      const markdown = await this.invokeLocalLLM(
        `Describe this image in structured Markdown format:\n${imagePath}`,
      );
      return markdown;
    } catch (err) {
      throw new SentryError(`Failed to parse image: ${imagePath}`, 'IMAGE_PARSE_ERROR');
    }
  }

  /**
   * Summarize a document to key points.
   */
  async summarizeDoc(docText: string, maxWords: number = 200): Promise<string> {
    try {
      const cached = this.getCached(docText);
      if (cached) return cached;

      const summary = await this.invokeLocalLLM(
        `Summarize the following in ${maxWords} words or less:\n\n${docText}`,
      );

      this.setCached(docText, summary);
      return summary;
    } catch (err) {
      logger.warn('Document summarization failed, returning original', { error: err });
      return docText.substring(0, maxWords);
    }
  }

  /**
   * Invoke local LLM via Ollama API.
   */
  private async invokeLocalLLM(prompt: string): Promise<string> {
    try {
      const response = await axios.post(
        `${this.config.endpoint}/api/generate`,
        {
          model: this.config.model,
          prompt,
          stream: false,
        },
        { timeout: 30000 },
      );

      if (response.data?.response) {
        return response.data.response.trim();
      }

      throw new Error('No response from local LLM');
    } catch (err) {
      logger.warn('Local LLM unavailable, would fallback to cloud', { error: err });
      // In production, would fallback to cloud Gemini here
      throw err;
    }
  }

  /**
   * Check if local LLM is available.
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.config.endpoint}/api/tags`, { timeout: 5000 });
      return response.status === 200;
    } catch {
      return false;
    }
  }

  /**
   * Cache management.
   */
  private getCached(key: string): string | null {
    const timestamp = this.cacheTimestamps.get(key);
    if (!timestamp || Date.now() - timestamp > this.CACHE_TTL_MS) {
      this.cache.delete(key);
      return null;
    }
    return this.cache.get(key) || null;
  }

  private setCached(key: string, value: string): void {
    this.cache.set(key, value);
    this.cacheTimestamps.set(key, Date.now());
  }

  /**
   * Clear cache.
   */
  clearCache(): void {
    this.cache.clear();
    this.cacheTimestamps.clear();
    logger.info('Cache cleared');
  }
}

export default LocalLMBouncer;
