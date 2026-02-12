/**
 * Types for Kadi4Mat Records
 */

import type { User, HALLinks, Actions } from './index';

/**
 * Extra metadata value structure (can be nested)
 */
export interface ExtraMetadataValue {
  key: string;
  type: 'str' | 'int' | 'float' | 'bool' | 'dict' | 'list';
  value: string | number | boolean | ExtraMetadataValue[];
  unit?: string;
}

/**
 * Extra metadata entry for records
 */
export interface ExtraMetadata {
  key: string;
  type: 'str' | 'int' | 'float' | 'bool' | 'dict' | 'list';
  value: string | number | boolean | ExtraMetadataValue[];
  unit?: string;
}

/**
 * File information in a record
 */
export interface FileInfo {
  id: string;
  name: string;
  size: number;
  mimetype?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Record data structure
 */
export interface Record {
  id: number;
  identifier: string;
  title?: string;
  description?: string;
  plain_description?: string;
  state: 'draft' | 'active' | 'inactive' | 'submitted' | 'published';
  license?: string;
  tags?: string[];
  extras?: ExtraMetadata[];
  files?: FileInfo[];
  created_at: string;
  last_modified: string;
  creator: User;
  _links: HALLinks & {
    collections?: string;
    files?: string;
    download_files?: string;
    file_revisions?: string;
    records_from?: string;
    records_to?: string;
    revisions?: string;
    uploads?: string;
    user_roles?: string;
    group_roles?: string;
  };
  _actions?: Actions;
}

/**
 * Parameters for creating a new record
 */
export interface CreateRecordParams {
  title: string;
  identifier?: string;
  description?: string;
  state?: 'draft' | 'active' | 'inactive' | 'submitted' | 'published';
  visibility?: 'private' | 'internal' | 'public';
  license?: string;
  tags?: string[];
  extras?: ExtraMetadata[];
}

/**
 * Parameters for updating a record
 */
export interface UpdateRecordParams {
  title?: string;
  description?: string;
  state?: 'draft' | 'active' | 'inactive' | 'submitted' | 'published';
  visibility?: 'private' | 'internal' | 'public';
  license?: string;
  tags?: string[];
  extras?: ExtraMetadata[];
}

/**
 * Parameters for uploading a file
 */
export interface UploadFileParams {
  file: Blob | ArrayBuffer | Uint8Array;
  fileName: string;
  description?: string;
  force?: boolean; // Overwrite if exists
}
