# Obsidian Frontmatter ↔ Kadi4Mat Extras Mapping Strategy

## Key Finding: No Auto-Typing

**Test Results**: Kadi4Mat API **requires** explicit `type` field in extras. There is no auto-typing.

```
❌ { key: 'temp', value: 25.5 }                    // FAILS
✅ { key: 'temp', type: 'float', value: 25.5 }     // WORKS
```

## Proposed Architecture

### Two-Layer Approach (Recommended)

```
Obsidian Note (YAML)
        ↓
[Obsidian Plugin Layer]
  - Extract frontmatter
  - Map special fields (tags, title, etc.)
  - Convert to intermediate JSON
        ↓
[Client Library Layer]
  - Convert JSON to Kadi4Mat extras format
  - Add type declarations
  - Handle nested structures
        ↓
Kadi4Mat API
```

### Layer 1: Obsidian Plugin (obsidian-kadi4mat-sync)

**Responsibility**: Semantic mapping of Obsidian-specific fields

```typescript
// In obsidian-kadi4mat-sync plugin
interface ObsidianToKadiMapping {
  // Core Kadi4Mat fields (extracted from frontmatter)
  title: string;           // from note title or frontmatter
  identifier?: string;     // from frontmatter or generated
  description?: string;    // from note content
  state?: string;          // from frontmatter
  visibility?: string;     // from frontmatter
  tags?: string[];         // from Obsidian tags
  
  // Custom metadata (everything else goes to extras)
  metadata: Record<string, any>;
}

function extractKadiFields(note: TFile, frontmatter: any): ObsidianToKadiMapping {
  return {
    title: frontmatter.kadi_title || note.basename,
    identifier: frontmatter.kadi_identifier,
    state: frontmatter.kadi_state || 'draft',
    visibility: frontmatter.kadi_visibility || 'private',
    tags: extractTags(note),  // Obsidian's tag system
    metadata: filterMetadata(frontmatter)  // Everything else
  };
}

function filterMetadata(frontmatter: any): Record<string, any> {
  const exclude = [
    'kadi_title', 'kadi_identifier', 'kadi_state', 'kadi_visibility',
    'cssclasses', 'aliases', 'position'  // Obsidian-specific
  ];
  
  return Object.fromEntries(
    Object.entries(frontmatter)
      .filter(([key]) => !exclude.includes(key))
  );
}
```

### Layer 2: Client Library Helper (kadi4mat-client)

**Responsibility**: Generic JSON → Kadi4Mat extras conversion

```typescript
// In kadi4mat-client/src/utils/extras.ts

export interface ExtrasOptions {
  /** Prefix for nested keys (e.g., 'sample.name' vs 'sample_name') */
  flattenSeparator?: '.' | '_' | null;
  
  /** Whether to parse units from string values (e.g., "25.5 °C") */
  parseUnits?: boolean;
  
  /** Whether to create nested dict structures or flatten */
  nestObjects?: boolean;
}

/**
 * Convert generic JSON object to Kadi4Mat extras format
 * 
 * @example
 * Input:
 * {
 *   temperature: 25.5,
 *   experimenter: "John Doe",
 *   sample: {
 *     name: "Sample A",
 *     mass: 10.5
 *   }
 * }
 * 
 * Output (nestObjects: true):
 * [
 *   { key: 'temperature', type: 'float', value: 25.5 },
 *   { key: 'experimenter', type: 'str', value: 'John Doe' },
 *   { 
 *     key: 'sample', 
 *     type: 'dict',
 *     value: [
 *       { key: 'name', type: 'str', value: 'Sample A' },
 *       { key: 'mass', type: 'float', value: 10.5 }
 *     ]
 *   }
 * ]
 * 
 * Output (nestObjects: false):
 * [
 *   { key: 'temperature', type: 'float', value: 25.5 },
 *   { key: 'experimenter', type: 'str', value: 'John Doe' },
 *   { key: 'sample_name', type: 'str', value: 'Sample A' },
 *   { key: 'sample_mass', type: 'float', value: 10.5 }
 * ]
 */
export function jsonToExtras(
  data: Record<string, any>,
  options: ExtrasOptions = {}
): ExtraMetadata[] {
  const {
    flattenSeparator = '_',
    parseUnits = true,
    nestObjects = true
  } = options;
  
  const extras: ExtraMetadata[] = [];
  
  for (const [key, value] of Object.entries(data)) {
    extras.push(...convertValue(key, value, nestObjects, parseUnits, flattenSeparator));
  }
  
  return extras;
}

function convertValue(
  key: string,
  value: any,
  nestObjects: boolean,
  parseUnits: boolean,
  separator: string | null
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
    return [{
      key,
      type: 'list',
      value: value.map((item, index) => {
        if (typeof item === 'object') {
          // Complex list items become nested dicts
          const subExtras = convertValue(index.toString(), item, true, parseUnits, separator);
          return subExtras[0];
        } else {
          const subExtras = convertValue(index.toString(), item, false, parseUnits, null);
          return subExtras[0];
        }
      })
    }];
  }
  
  // Object (nested structure)
  if (typeof value === 'object') {
    if (nestObjects) {
      // Create nested dict
      const nestedValues: ExtraMetadataValue[] = [];
      for (const [subKey, subValue] of Object.entries(value)) {
        const converted = convertValue(subKey, subValue, true, parseUnits, separator);
        nestedValues.push(...converted);
      }
      return [{
        key,
        type: 'dict',
        value: nestedValues
      }];
    } else {
      // Flatten with separator
      const flattened: ExtraMetadata[] = [];
      for (const [subKey, subValue] of Object.entries(value)) {
        const flatKey = separator ? `${key}${separator}${subKey}` : `${key}_${subKey}`;
        flattened.push(...convertValue(flatKey, subValue, false, parseUnits, separator));
      }
      return flattened;
    }
  }
  
  // Fallback
  return [{ key, type: 'str', value: String(value) }];
}

/**
 * Parse value with unit from string (e.g., "25.5 °C" → {value: 25.5, unit: "°C"})
 */
function parseValueWithUnit(str: string): { value: number; unit: string; type: 'int' | 'float' } | null {
  const match = str.match(/^([-+]?[\d.]+)\s*([^\d\s].*)$/);
  if (!match) return null;
  
  const value = parseFloat(match[1]);
  const unit = match[2].trim();
  
  if (isNaN(value) || !unit) return null;
  
  return {
    value,
    unit,
    type: Number.isInteger(value) ? 'int' : 'float'
  };
}

/**
 * Convert Kadi4Mat extras back to JSON object
 */
export function extrasToJson(extras: ExtraMetadata[]): Record<string, any> {
  const result: Record<string, any> = {};
  
  for (const extra of extras) {
    if (extra.type === 'dict' && Array.isArray(extra.value)) {
      result[extra.key] = extrasToJson(extra.value as ExtraMetadata[]);
    } else if (extra.type === 'list' && Array.isArray(extra.value)) {
      result[extra.key] = (extra.value as ExtraMetadataValue[]).map(item => {
        if (item.type === 'dict') {
          return extrasToJson(item.value as ExtraMetadata[]);
        }
        return item.value;
      });
    } else {
      // Add unit to value if present
      if (extra.unit) {
        result[extra.key] = `${extra.value} ${extra.unit}`;
      } else {
        result[extra.key] = extra.value;
      }
    }
  }
  
  return result;
}
```

## Usage Examples

### In Obsidian Plugin

```typescript
import { KadiClient, jsonToExtras } from 'kadi4mat-client';

// Read Obsidian note
const file = app.vault.getActiveFile();
const frontmatter = app.metadataCache.getFileCache(file)?.frontmatter;
const content = await app.vault.read(file);

// Extract Kadi4Mat fields
const kadiFields = extractKadiFields(file, frontmatter);

// Convert metadata to extras using client library helper
const extras = jsonToExtras(kadiFields.metadata, {
  nestObjects: true,
  parseUnits: true,
  flattenSeparator: '_'
});

// Create record
const record = await client.createRecord({
  title: kadiFields.title,
  identifier: kadiFields.identifier,
  description: content,
  state: kadiFields.state,
  visibility: kadiFields.visibility,
  tags: kadiFields.tags,
  extras: extras
});
```

### Example: Obsidian Note

```yaml
---
# Core Kadi4Mat fields
kadi_title: "Experiment 2026-02-11"
kadi_identifier: "exp-2026-02-11-001"
kadi_state: "draft"
kadi_visibility: "private"

# Obsidian-specific (ignored)
cssclasses: [experiment]
aliases: [exp-001]

# Custom metadata (→ extras)
experimenter: "John Doe"
temperature: "25.5 °C"
pressure: 1013
completed: false

# Nested structure
sample:
  name: "Sample A"
  type: "powder"
  mass: "10.5 g"
  active: true

# Lists
conditions:
  - "room temperature"
  - "ambient pressure"
  - "dry nitrogen"

tags:
  - experiment
  - battery
  - testing
---

# Experiment Notes
...
```

### Converted to Kadi4Mat

```typescript
{
  title: "Experiment 2026-02-11",
  identifier: "exp-2026-02-11-001",
  state: "draft",
  visibility: "private",
  tags: ["experiment", "battery", "testing"],
  extras: [
    { key: 'experimenter', type: 'str', value: 'John Doe' },
    { key: 'temperature', type: 'float', value: 25.5, unit: '°C' },
    { key: 'pressure', type: 'int', value: 1013 },
    { key: 'completed', type: 'bool', value: false },
    {
      key: 'sample',
      type: 'dict',
      value: [
        { key: 'name', type: 'str', value: 'Sample A' },
        { key: 'type', type: 'str', value: 'powder' },
        { key: 'mass', type: 'float', value: 10.5, unit: 'g' },
        { key: 'active', type: 'bool', value: true }
      ]
    },
    {
      key: 'conditions',
      type: 'list',
      value: [
        { type: 'str', value: 'room temperature' },
        { type: 'str', value: 'ambient pressure' },
        { type: 'str', value: 'dry nitrogen' }
      ]
    }
  ]
}
```

## Implementation Plan

### Phase 1: Client Library Helper (kadi4mat-client)
1. Create `src/utils/extras.ts` with conversion functions
2. Export `jsonToExtras()` and `extrasToJson()` helpers
3. Add unit tests
4. Update TypeScript types if needed

### Phase 2: Obsidian Plugin Integration (obsidian-kadi4mat-sync)
1. Create frontmatter extraction logic
2. Map Obsidian-specific fields
3. Use client library helpers for conversion
4. Implement bidirectional sync

### Phase 3: Optional Enhancements
1. Template system for field mapping
2. Custom type hints in frontmatter
3. Validation and error handling
4. Conflict resolution

## Benefits of This Approach

✅ **Separation of Concerns**
- Client: Generic JSON → Kadi4Mat conversion
- Plugin: Obsidian-specific logic

✅ **Reusability**
- Client helper can be used by other applications
- Plugin focuses on Obsidian integration

✅ **Flexibility**
- Users can choose nested vs flat structures
- Unit parsing can be toggled
- Easy to extend

✅ **Type Safety**
- TypeScript types throughout
- Compile-time validation

✅ **Testability**
- Each layer can be tested independently
- Easy to mock

## Next Steps

1. Implement `jsonToExtras()` helper in client library
2. Add comprehensive tests
3. Update plugin to use the helper
4. Document the mapping conventions
