/**
 * HTTP utility functions for making requests to Kadi4Mat API
 */

import { KadiClientConfig, ApiResponse } from '../types/common';
import { KadiNetworkError, createKadiError } from './errors';

/**
 * HTTP request options
 */
export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  params?: Record<string, string | number | boolean>;
}

/**
 * Build URL with query parameters
 */
export function buildUrl(baseUrl: string, endpoint: string, params?: Record<string, any>): string {
  const url = new URL(endpoint, baseUrl);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

/**
 * Build request headers with authentication
 */
export function buildHeaders(
  config: KadiClientConfig,
  additionalHeaders?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.pat}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...additionalHeaders,
  };

  return headers;
}

/**
 * Make HTTP request to Kadi4Mat API
 */
export async function request<T>(
  config: KadiClientConfig,
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { method = 'GET', headers: customHeaders, body, params } = options;

  const url = buildUrl(config.host, endpoint, params);
  const headers = buildHeaders(config, customHeaders);

  const requestInit: RequestInit = {
    method,
    headers,
  };

  // Add body for non-GET requests
  if (body && method !== 'GET') {
    requestInit.body = JSON.stringify(body);
  }

  // Add timeout support
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.timeout || 60000);
  requestInit.signal = controller.signal;

  try {
    const response = await fetch(url, requestInit);
    clearTimeout(timeoutId);

    // Parse response body
    let data: T;
    const contentType = response.headers.get('content-type');

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = (await response.text()) as any;
    }

    // Check for HTTP errors
    if (!response.ok) {
      const errorMessage = extractErrorMessage(data);
      throw createKadiError(response.status, errorMessage, data);
    }

    // Build response headers object
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    return {
      data,
      status: response.status,
      headers: responseHeaders,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    // Re-throw KadiError instances
    if (error instanceof Error && error.name.startsWith('Kadi')) {
      throw error;
    }

    // Handle network errors
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new KadiNetworkError('Request timeout', error);
      }
      throw new KadiNetworkError(`Network error: ${error.message}`, error);
    }

    throw new KadiNetworkError('Unknown network error');
  }
}

/**
 * Extract error message from response data
 */
function extractErrorMessage(data: any): string {
  if (typeof data === 'string') {
    return data;
  }

  if (data && typeof data === 'object') {
    // Try common error message fields
    if (data.message) return data.message;
    if (data.error) return data.error;
    if (data.detail) return data.detail;
    if (data.errors) {
      if (Array.isArray(data.errors)) {
        return data.errors.join(', ');
      }
      return JSON.stringify(data.errors);
    }
  }

  return 'Unknown error';
}

/**
 * Upload file to Kadi4Mat
 */
export async function uploadFile(
  config: KadiClientConfig,
  endpoint: string,
  file: Blob | ArrayBuffer | Uint8Array,
  fileName: string,
  additionalFields?: Record<string, string>
): Promise<ApiResponse<any>> {
  const url = buildUrl(config.host, endpoint);

  // Build form data
  const formData = new FormData();

  // Convert ArrayBuffer/Uint8Array to Blob if needed
  let fileBlob: Blob;
  if (file instanceof Blob) {
    fileBlob = file;
  } else if (file instanceof Uint8Array) {
    // Convert Uint8Array to ArrayBuffer then to Blob
    const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
    // Ensure we have an ArrayBuffer, not SharedArrayBuffer
    if (buffer instanceof ArrayBuffer) {
      fileBlob = new Blob([buffer]);
    } else {
      throw new Error('SharedArrayBuffer is not supported');
    }
  } else {
    // ArrayBuffer
    fileBlob = new Blob([file]);
  }

  formData.append('file', fileBlob, fileName);

  // Add additional fields
  if (additionalFields) {
    Object.entries(additionalFields).forEach(([key, value]) => {
      formData.append(key, value);
    });
  }

  const headers = {
    Authorization: `Bearer ${config.pat}`,
    // Note: Don't set Content-Type for FormData, browser will set it with boundary
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.timeout || 60000);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = extractErrorMessage(data);
      throw createKadiError(response.status, errorMessage, data);
    }

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    return {
      data,
      status: response.status,
      headers: responseHeaders,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error && error.name.startsWith('Kadi')) {
      throw error;
    }

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new KadiNetworkError('Upload timeout', error);
      }
      throw new KadiNetworkError(`Upload failed: ${error.message}`, error);
    }

    throw new KadiNetworkError('Unknown upload error');
  }
}
