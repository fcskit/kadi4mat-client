/**
 * Basic tests for kadi4mat-client
 */

import { KadiClient } from '../src';
import {
  KadiError,
  KadiAuthError,
  KadiNotFoundError,
  KadiValidationError,
} from '../src/utils/errors';

describe('KadiClient', () => {
  describe('constructor', () => {
    it('should create a client with required config', () => {
      const client = new KadiClient({
        host: 'https://kadi.example.com',
        pat: 'test-token',
      });

      expect(client).toBeInstanceOf(KadiClient);
    });

    it('should apply default timeout and verify settings', () => {
      const client = new KadiClient({
        host: 'https://kadi.example.com',
        pat: 'test-token',
      });

      // Can't directly test private config, but can verify client was created
      expect(client).toBeInstanceOf(KadiClient);
    });

    it('should accept custom timeout and verify settings', () => {
      const client = new KadiClient({
        host: 'https://kadi.example.com',
        pat: 'test-token',
        timeout: 30000,
        verify: false,
      });

      expect(client).toBeInstanceOf(KadiClient);
    });
  });

  describe('type exports', () => {
    it('should export KadiClient', () => {
      expect(KadiClient).toBeDefined();
    });

    it('should export error classes', () => {
      expect(KadiError).toBeDefined();
      expect(KadiAuthError).toBeDefined();
      expect(KadiNotFoundError).toBeDefined();
      expect(KadiValidationError).toBeDefined();
    });
  });
});

describe('Error classes', () => {
  describe('KadiError', () => {
    it('should create a basic error', () => {
      const error = new KadiError('Test error');

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(KadiError);
      expect(error.message).toBe('Test error');
      expect(error.name).toBe('KadiError');
    });

    it('should include status code and response', () => {
      const response = { detail: 'Error details' };
      const error = new KadiError('Test error', 400, response);

      expect(error.statusCode).toBe(400);
      expect(error.response).toBe(response);
    });
  });

  describe('KadiAuthError', () => {
    it('should create an auth error', () => {
      const error = new KadiAuthError('Auth failed', 401);

      expect(error).toBeInstanceOf(KadiError);
      expect(error).toBeInstanceOf(KadiAuthError);
      expect(error.message).toBe('Auth failed');
      expect(error.statusCode).toBe(401);
      expect(error.name).toBe('KadiAuthError');
    });

    it('should have a default message', () => {
      const error = new KadiAuthError();

      expect(error.message).toBe('Authentication failed');
    });
  });

  describe('KadiNotFoundError', () => {
    it('should create a not found error', () => {
      const error = new KadiNotFoundError('Not found');

      expect(error).toBeInstanceOf(KadiError);
      expect(error).toBeInstanceOf(KadiNotFoundError);
      expect(error.message).toBe('Not found');
      expect(error.statusCode).toBe(404);
      expect(error.name).toBe('KadiNotFoundError');
    });
  });

  describe('KadiValidationError', () => {
    it('should create a validation error', () => {
      const error = new KadiValidationError('Validation failed', 422);

      expect(error).toBeInstanceOf(KadiError);
      expect(error).toBeInstanceOf(KadiValidationError);
      expect(error.message).toBe('Validation failed');
      expect(error.statusCode).toBe(422);
      expect(error.name).toBe('KadiValidationError');
    });
  });
});
