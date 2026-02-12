/**
 * Custom error classes for Kadi4Mat client
 */

/**
 * Base error class for all Kadi4Mat errors
 */
export class KadiError extends Error {
  public readonly statusCode?: number;
  public readonly response?: any;

  constructor(message: string, statusCode?: number, response?: any) {
    super(message);
    this.name = 'KadiError';
    this.statusCode = statusCode;
    this.response = response;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (typeof (Error as any).captureStackTrace === 'function') {
      (Error as any).captureStackTrace(this, KadiError);
    }
  }
}

/**
 * Authentication error (401, 403)
 */
export class KadiAuthError extends KadiError {
  constructor(message: string = 'Authentication failed', statusCode?: number, response?: any) {
    super(message, statusCode, response);
    this.name = 'KadiAuthError';
  }
}

/**
 * Resource not found error (404)
 */
export class KadiNotFoundError extends KadiError {
  constructor(message: string = 'Resource not found', statusCode = 404, response?: any) {
    super(message, statusCode, response);
    this.name = 'KadiNotFoundError';
  }
}

/**
 * Validation error (400, 422)
 */
export class KadiValidationError extends KadiError {
  constructor(message: string = 'Validation failed', statusCode?: number, response?: any) {
    super(message, statusCode, response);
    this.name = 'KadiValidationError';
  }
}

/**
 * Rate limit error (429)
 */
export class KadiRateLimitError extends KadiError {
  constructor(message: string = 'Rate limit exceeded', statusCode = 429, response?: any) {
    super(message, statusCode, response);
    this.name = 'KadiRateLimitError';
  }
}

/**
 * Server error (500+)
 */
export class KadiServerError extends KadiError {
  constructor(message: string = 'Server error', statusCode?: number, response?: any) {
    super(message, statusCode, response);
    this.name = 'KadiServerError';
  }
}

/**
 * Network error (no response from server)
 */
export class KadiNetworkError extends KadiError {
  constructor(message: string = 'Network error', originalError?: Error) {
    super(message, undefined, originalError);
    this.name = 'KadiNetworkError';
  }
}

/**
 * Helper function to create appropriate error based on status code
 */
export function createKadiError(statusCode: number, message: string, response?: any): KadiError {
  switch (statusCode) {
    case 400:
    case 422:
      return new KadiValidationError(message, statusCode, response);
    case 401:
    case 403:
      return new KadiAuthError(message, statusCode, response);
    case 404:
      return new KadiNotFoundError(message, statusCode, response);
    case 429:
      return new KadiRateLimitError(message, statusCode, response);
    case 500:
    case 502:
    case 503:
    case 504:
      return new KadiServerError(message, statusCode, response);
    default:
      return new KadiError(message, statusCode, response);
  }
}
