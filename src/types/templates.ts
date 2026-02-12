/**
 * Types for Kadi4Mat Templates
 */

/**
 * Field types supported in templates
 */
export type TemplateFieldType =
  | 'string'
  | 'text'
  | 'integer'
  | 'float'
  | 'boolean'
  | 'date'
  | 'datetime'
  | 'select'
  | 'multiselect'
  | 'link';

/**
 * Template field definition
 */
export interface TemplateField {
  key: string;
  label: string;
  type: TemplateFieldType;
  required?: boolean;
  default?: any;
  options?: string[]; // For select/multiselect types
  unit?: string;
  description?: string;
}

/**
 * Template data structure
 */
export interface Template {
  id: number;
  identifier: string;
  title: string;
  description?: string;
  type: 'record' | 'collection';
  fields: TemplateField[];
  created_at: string;
  updated_at: string;
  created_by: number;
}

/**
 * Parameters for creating a new template
 */
export interface CreateTemplateParams {
  title: string;
  identifier?: string;
  description?: string;
  type: 'record' | 'collection';
  fields: TemplateField[];
}

/**
 * Parameters for updating a template
 */
export interface UpdateTemplateParams {
  title?: string;
  description?: string;
  fields?: TemplateField[];
}
