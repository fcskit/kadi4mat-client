/**
 * Main type exports for kadi4mat-client
 */

// Common types
export * from './common';

// Resource types
export * from './records';
export * from './collections';
export * from './templates';

// Search types
export interface SearchParams {
  query?: string;
  type?: 'record' | 'collection' | 'template';
  state?: 'draft' | 'submitted' | 'published';
  visibility?: 'private' | 'internal' | 'public';
  created_by?: number;
  page?: number;
  per_page?: number;
}

export interface SearchResult {
  id: number;
  type: 'record' | 'collection' | 'template';
  identifier: string;
  title: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

// User and Group types

/**
 * User identity information (nested within User)
 */
export interface UserIdentity {
  username: string;
  email: string;
  email_confirmed: boolean;
  type: string; // e.g., 'ldap', 'local'
}

/**
 * User object as returned by Kadi4Mat API
 */
export interface User {
  id: number;
  displayname: string;
  created_at: string;
  state: string; // e.g., 'active'
  orcid: string | null;
  identity: UserIdentity;
  _links: {
    self: string;
    view: string;
    collections: string;
    groups: string;
    identities: string;
    records: string;
    templates: string;
  };
}

export interface Group {
  id: number;
  name: string;
  description?: string;
  members?: number[]; // Array of user IDs
  created_at: string;
  updated_at: string;
}
