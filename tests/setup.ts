/**
 * Test setup and global configuration.
 */

import '@testing-library/jest-dom';

// Mock logger to avoid file I/O in tests
jest.mock('@utils/logger', () => ({
  __esModule: true,
  default: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error';
