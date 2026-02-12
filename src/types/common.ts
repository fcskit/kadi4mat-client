/**
 * Common types used throughout the Kadi4Mat client
 */

/**
 * Configuration options for the Kadi4Mat client
 */
export interface KadiClientConfig {
  /** Base URL of the Kadi4Mat instance (e.g., "https://kadi.iam.kit.edu") */
  host: string;

  /** Personal Access Token for authentication */
  pat: string;

  /** Request timeout in milliseconds (default: 60000) */
  timeout?: number;

  /** Whether to verify SSL certificates (default: true) */
  verify?: boolean;
}

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

/**
 * Pagination parameters for list endpoints
 */
export interface PaginationParams {
  page?: number;
  per_page?: number;
}

/**
 * HAL (Hypertext Application Language) links structure
 */
export interface HALLinks {
  self: string;
  view?: string;
  [key: string]: string | undefined;
}

/**
 * Pagination links structure
 */
export interface PaginationLinks {
  self: string;
  next?: string;
  prev?: string;
  first?: string;
  last?: string;
}

/**
 * Pagination metadata in HAL responses
 */
export interface PaginationMetadata {
  _links: PaginationLinks;
  page: number;
  per_page: number;
  total_items: number;
  total_pages: number;
}

/**
 * Actions available for a resource
 */
export interface Actions {
  [action: string]: string;
}

/**
 * Standard paginated response following HAL structure
 */
export interface PaginatedResponse<T> {
  items: T[];
  _pagination: PaginationMetadata;
  _actions?: Actions;
}
