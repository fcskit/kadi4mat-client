/**
 * Main Kadi4Mat API client
 */

import { KadiClientConfig, PaginationParams, PaginatedResponse } from '../types/common';
import {
  Record as KadiRecord,
  CreateRecordParams,
  UpdateRecordParams,
  FileInfo,
  UploadFileParams,
} from '../types/records';
import { Collection, CreateCollectionParams, UpdateCollectionParams } from '../types/collections';
import { Template, CreateTemplateParams, UpdateTemplateParams } from '../types/templates';
import { SearchParams, SearchResult, User, Group } from '../types';
import { request, uploadFile } from '../utils/http';

/**
 * KadiClient - Main client for interacting with Kadi4Mat API
 */
export class KadiClient {
  private config: KadiClientConfig;

  /**
   * Create a new Kadi4Mat client
   *
   * @param config Client configuration
   * @example
   * ```typescript
   * const client = new KadiClient({
   *   host: 'https://kadi.iam.kit.edu',
   *   pat: 'your-personal-access-token'
   * });
   * ```
   */
  constructor(config: KadiClientConfig) {
    this.config = {
      timeout: 60000, // Default 60 second timeout
      verify: true, // Default SSL verification enabled
      ...config,
    };
  }

  // ==================== Records ====================

  /**
   * Get a record by ID
   */
  async getRecord(id: number): Promise<KadiRecord> {
    const response = await request<KadiRecord>(this.config, `/api/records/${id}`);
    return response.data;
  }

  /**
   * Create a new record
   */
  async createRecord(params: CreateRecordParams): Promise<KadiRecord> {
    const response = await request<KadiRecord>(this.config, '/api/records', {
      method: 'POST',
      body: params,
    });
    return response.data;
  }

  /**
   * Update a record
   */
  async updateRecord(id: number, params: UpdateRecordParams): Promise<KadiRecord> {
    const response = await request<KadiRecord>(this.config, `/api/records/${id}`, {
      method: 'PATCH',
      body: params,
    });
    return response.data;
  }

  /**
   * Delete a record
   */
  async deleteRecord(id: number): Promise<void> {
    await request(this.config, `/api/records/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * List records with pagination
   */
  async listRecords(params?: PaginationParams): Promise<PaginatedResponse<KadiRecord>> {
    const response = await request<PaginatedResponse<KadiRecord>>(this.config, '/api/records', {
      params: params as Record<string, string | number | boolean>,
    });
    return response.data;
  }

  // ==================== Files ====================

  /**
   * Get files for a record
   */
  async getRecordFiles(recordId: number): Promise<FileInfo[]> {
    const response = await request<FileInfo[]>(this.config, `/api/records/${recordId}/files`);
    return response.data;
  }

  /**
   * Upload a file to a record
   */
  async uploadRecordFile(recordId: number, params: UploadFileParams): Promise<FileInfo> {
    const additionalFields: Record<string, string> = {};
    if (params.description) {
      additionalFields.description = params.description;
    }
    if (params.force !== undefined) {
      additionalFields.force = String(params.force);
    }

    const response = await uploadFile(
      this.config,
      `/api/records/${recordId}/files`,
      params.file,
      params.fileName,
      additionalFields
    );
    return response.data;
  }

  /**
   * Download a file from a record
   */
  async downloadRecordFile(recordId: number, fileId: string): Promise<Blob> {
    const url = `${this.config.host}/api/records/${recordId}/files/${fileId}/download`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.config.pat}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to download file: ${response.statusText}`);
    }

    return response.blob();
  }

  /**
   * Delete a file from a record
   */
  async deleteRecordFile(recordId: number, fileId: string): Promise<void> {
    await request(this.config, `/api/records/${recordId}/files/${fileId}`, {
      method: 'DELETE',
    });
  }

  // ==================== Collections ====================

  /**
   * Get a collection by ID
   */
  async getCollection(id: number): Promise<Collection> {
    const response = await request<Collection>(this.config, `/api/collections/${id}`);
    return response.data;
  }

  /**
   * Create a new collection
   */
  async createCollection(params: CreateCollectionParams): Promise<Collection> {
    const response = await request<Collection>(this.config, '/api/collections', {
      method: 'POST',
      body: params,
    });
    return response.data;
  }

  /**
   * Update a collection
   */
  async updateCollection(id: number, params: UpdateCollectionParams): Promise<Collection> {
    const response = await request<Collection>(this.config, `/api/collections/${id}`, {
      method: 'PATCH',
      body: params,
    });
    return response.data;
  }

  /**
   * Delete a collection
   */
  async deleteCollection(id: number): Promise<void> {
    await request(this.config, `/api/collections/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * List collections with pagination
   */
  async listCollections(params?: PaginationParams): Promise<PaginatedResponse<Collection>> {
    const response = await request<PaginatedResponse<Collection>>(this.config, '/api/collections', {
      params: params as Record<string, string | number | boolean>,
    });
    return response.data;
  }

  /**
   * Add records to a collection
   */
  async addRecordsToCollection(collectionId: number, recordIds: number[]): Promise<void> {
    await request(this.config, `/api/collections/${collectionId}/records`, {
      method: 'POST',
      body: { record_ids: recordIds },
    });
  }

  /**
   * Remove records from a collection
   */
  async removeRecordsFromCollection(collectionId: number, recordIds: number[]): Promise<void> {
    await request(this.config, `/api/collections/${collectionId}/records`, {
      method: 'DELETE',
      body: { record_ids: recordIds },
    });
  }

  // ==================== Templates ====================

  /**
   * Get a template by ID
   */
  async getTemplate(id: number): Promise<Template> {
    const response = await request<Template>(this.config, `/api/templates/${id}`);
    return response.data;
  }

  /**
   * Create a new template
   */
  async createTemplate(params: CreateTemplateParams): Promise<Template> {
    const response = await request<Template>(this.config, '/api/templates', {
      method: 'POST',
      body: params,
    });
    return response.data;
  }

  /**
   * Update a template
   */
  async updateTemplate(id: number, params: UpdateTemplateParams): Promise<Template> {
    const response = await request<Template>(this.config, `/api/templates/${id}`, {
      method: 'PATCH',
      body: params,
    });
    return response.data;
  }

  /**
   * Delete a template
   */
  async deleteTemplate(id: number): Promise<void> {
    await request(this.config, `/api/templates/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * List templates with pagination
   */
  async listTemplates(params?: PaginationParams): Promise<PaginatedResponse<Template>> {
    const response = await request<PaginatedResponse<Template>>(this.config, '/api/templates', {
      params: params as Record<string, string | number | boolean>,
    });
    return response.data;
  }

  // ==================== Search ====================

  /**
   * Search for resources (records, collections, templates)
   */
  async search(params: SearchParams): Promise<PaginatedResponse<SearchResult>> {
    const response = await request<PaginatedResponse<SearchResult>>(
      this.config,
      '/api/search/resources',
      {
        params: params as Record<string, string | number | boolean>,
      }
    );
    return response.data;
  }

  // ==================== Users & Groups ====================

  /**
   * Get a user by ID
   */
  async getUser(id: number): Promise<User> {
    const response = await request<User>(this.config, `/api/users/${id}`);
    return response.data;
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<User> {
    const response = await request<User>(this.config, '/api/users/me');
    return response.data;
  }

  /**
   * Get a group by ID
   */
  async getGroup(id: number): Promise<Group> {
    const response = await request<Group>(this.config, `/api/groups/${id}`);
    return response.data;
  }

  /**
   * List groups with pagination
   */
  async listGroups(params?: PaginationParams): Promise<PaginatedResponse<Group>> {
    const response = await request<PaginatedResponse<Group>>(this.config, '/api/groups', {
      params: params as Record<string, string | number | boolean>,
    });
    return response.data;
  }
}
