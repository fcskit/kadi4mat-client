/**
 * Types for Kadi4Mat Collections
 */

/**
 * Collection data structure
 */
export interface Collection {
  id: number;
  identifier: string;
  title: string;
  description?: string;
  visibility: 'private' | 'internal' | 'public';
  created_at: string;
  updated_at: string;
  created_by: number;
  records?: number[]; // Array of record IDs
}

/**
 * Parameters for creating a new collection
 */
export interface CreateCollectionParams {
  title: string;
  identifier?: string;
  description?: string;
  visibility?: 'private' | 'internal' | 'public';
  records?: number[];
}

/**
 * Parameters for updating a collection
 */
export interface UpdateCollectionParams {
  title?: string;
  description?: string;
  visibility?: 'private' | 'internal' | 'public';
  records?: number[];
}

/**
 * Parameters for adding records to a collection
 */
export interface AddRecordsParams {
  record_ids: number[];
}

/**
 * Parameters for removing records from a collection
 */
export interface RemoveRecordsParams {
  record_ids: number[];
}
