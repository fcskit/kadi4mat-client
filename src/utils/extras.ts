/**
 * Utilities for converting between JSON and Kadi4Mat extras format
 */

import type { ExtraMetadata, ExtraMetadataValue } from '../types/records';

export interface ExtrasOptions {
  /** Whether to create nested dict structures or flatten */
  nestObjects?: boolean;
  
  /** Prefix separator for flattened keys (e.g., 'sample.name' vs 'sample_name') */
  flattenSeparator?: '.' | '_';
  
  /** Whether to parse units from string values (e.g., "25.5 °C") */
  parseUnits?: boolean;
}

/**
 * Convert generic JSON object to Kadi4Mat extras format
 * 
 * This function handles the conversion from simple JavaScript objects
 * to Kadi4Mat's explicit type system with { key, type, value } structure.
 * 
 * @example
 * ```typescript
 * const data = {
 *   temperature: 25.5,
 *   experimenter: "John Doe",
 *   sample: {
 *     name: "Sample A",
 *     mass: 10.5
 *   }
 * };
 * 
 * const extras = jsonToExtras(data, { nestObjects: true });
 * // Returns:
 * // [
 * //   { key: 'temperature', type: 'float', value: 25.5 },
 * //   { key: 'experimenter', type: 'str', value: 'John Doe' },
 * //   { 
 * //     key: 'sample', 
 * //     type: 'dict',
 * //     value: [
 * //       { key: 'name', type: 'str', value: 'Sample A' },
 * //       { key: 'mass', type: 'float', value: 10.5 }
 * //     ]
 * //   }
 * // ]
 * ```
 * 
 * @param data - JavaScript object to convert
 * @param options - Conversion options
 * @returns Array of ExtraMetadata entries
 */
export function jsonToExtras(
  data: Record<string, unknown>,
  options: ExtrasOptions = {}
): ExtraMetadata[] {
  const {
    nestObjects = true,
    flattenSeparator = '_',
    parseUnits = true,
  } = options;

  const extras: ExtraMetadata[] = [];

  for (const [key, value] of Object.entries(data)) {
    extras.push(...convertValue(key, value, nestObjects, parseUnits, flattenSeparator));
  }

  return extras;
}

/**
 * Convert Kadi4Mat extras back to JSON object
 * 
 * This reverses the conversion from jsonToExtras, reconstructing
 * nested objects and handling units.
 * 
 * @example
 * ```typescript
 * const extras = [
 *   { key: 'temperature', type: 'float', value: 25.5, unit: '°C' },
 *   { 
 *     key: 'sample', 
 *     type: 'dict',
 *     value: [
 *       { key: 'name', type: 'str', value: 'Sample A' }
 *     ]
 *   }
 * ];
 * 
 * const data = extrasToJson(extras);
 * // Returns:
 * // {
 * //   temperature: "25.5 °C",  // unit appended as string
 * //   sample: {
 * //     name: "Sample A"
 * //   }
 * // }
 * ```
 * 
 * @param extras - Array of ExtraMetadata to convert
 * @returns JavaScript object
 */
export function extrasToJson(extras: ExtraMetadata[]): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const extra of extras) {
    if (extra.type === 'dict' && Array.isArray(extra.value)) {
      result[extra.key] = extrasToJson(extra.value as ExtraMetadata[]);
    } else if (extra.type === 'list' && Array.isArray(extra.value)) {
      result[extra.key] = extra.value.map((item) => {
        if (item.type === 'dict' && Array.isArray(item.value)) {
          return extrasToJson(item.value as ExtraMetadata[]);
        }
        return item.value;
      });
    } else {
      // Handle numbers with units - convert back to Obsidian ELN format
      if ((extra.type === 'int' || extra.type === 'float') && extra.unit) {
        result[extra.key] = { value: extra.value, unit: extra.unit };
      } else {
        result[extra.key] = extra.value;
      }
    }
  }

  return result;
}

/**
 * Internal function to convert a single value to ExtraMetadata
 */
function convertValue(
  key: string,
  value: unknown,
  nestObjects: boolean,
  parseUnits: boolean,
  separator: string
): ExtraMetadata[] {
  // Handle null/undefined
  if (value === null || value === undefined) {
    return [{ key, type: 'str', value: '' }];
  }

  // Boolean
  if (typeof value === 'boolean') {
    return [{ key, type: 'bool', value }];
  }

  // Number
  if (typeof value === 'number') {
    const type = Number.isInteger(value) ? 'int' : 'float';
    return [{ key, type, value }];
  }

  // String (possibly with unit)
  if (typeof value === 'string') {
    if (parseUnits) {
      const parsed = parseValueWithUnit(value);
      if (parsed) {
        return [{ key, type: parsed.type, value: parsed.value, unit: parsed.unit }];
      }
    }
    return [{ key, type: 'str', value }];
  }

  // Array
  if (Array.isArray(value)) {
    const listItems: ExtraMetadataValue[] = value.map((item, index) => {
      const converted = convertValue(index.toString(), item, true, parseUnits, separator);
      return converted[0] as ExtraMetadataValue;
    });

    return [
      {
        key,
        type: 'list',
        value: listItems,
      },
    ];
  }

  // Object (nested structure)
  if (typeof value === 'object' && value !== null) {
    const obj = value as Record<string, unknown>;
    
    // Special case: Obsidian ELN format {value: number, unit: string}
    // Convert to flat number with unit instead of nested dict
    if (
      'value' in obj &&
      'unit' in obj &&
      typeof obj.value === 'number' &&
      typeof obj.unit === 'string' &&
      Object.keys(obj).length === 2
    ) {
      const type = Number.isInteger(obj.value) ? 'int' : 'float';
      return [{ key, type, value: obj.value, unit: obj.unit }];
    }
    
    if (nestObjects) {
      // Create nested dict
      const nestedValues: ExtraMetadataValue[] = [];
      for (const [subKey, subValue] of Object.entries(obj)) {
        const converted = convertValue(subKey, subValue, true, parseUnits, separator);
        nestedValues.push(...(converted as ExtraMetadataValue[]));
      }
      return [
        {
          key,
          type: 'dict',
          value: nestedValues,
        },
      ];
    } else {
      // Flatten with separator
      const flattened: ExtraMetadata[] = [];
      for (const [subKey, subValue] of Object.entries(obj)) {
        const flatKey = `${key}${separator}${subKey}`;
        flattened.push(...convertValue(flatKey, subValue, false, parseUnits, separator));
      }
      return flattened;
    }
  }

  // Fallback: stringify unknown types
  return [{ key, type: 'str', value: String(value) }];
}

/**
 * Parse value with unit from string (e.g., "25.5 °C" → {value: 25.5, unit: "°C"})
 *
 * Supports various formats:
 * - "25.5 °C"
 * - "10.5 g"
 * - "1013 mbar"
 * - "+3.14 V"
 * - "-273.15 K"
 */
function parseValueWithUnit(
  str: string
): { value: number; unit: string; type: 'int' | 'float' } | null {
  // Match: optional sign, digits with optional decimal, whitespace, unit
  const match = str.match(/^([-+]?\d+\.?\d*)\s+([^\d\s].*)$/);
  if (!match || !match[1] || !match[2]) return null;

  const value = parseFloat(match[1]);
  const unit = match[2].trim();

  if (isNaN(value) || !unit) return null;

  return {
    value,
    unit,
    type: Number.isInteger(value) ? 'int' : 'float',
  };
}
