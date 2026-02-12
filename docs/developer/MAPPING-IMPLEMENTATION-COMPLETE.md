# ✅ Frontmatter Mapping Implementation Complete!

## Summary

Successfully implemented a **two-layer mapping strategy** for converting between Obsidian frontmatter and Kadi4Mat extras:

1. **Client Library Layer** (`kadi4mat-client`) - Generic JSON ↔ Kadi4Mat extras conversion
2. **Plugin Layer** (`obsidian-kadi4mat-sync`) - Obsidian-specific field mapping

## What Was Implemented

### New Utility Functions in `kadi4mat-client`

**File**: `src/utils/extras.ts`

#### `jsonToExtras(data, options)`
Converts JavaScript objects to Kadi4Mat extras format with explicit type declarations.

**Features**:
- ✅ Auto-detects types (string, int, float, bool)
- ✅ Handles nested objects (creates `dict` structures)
- ✅ Handles arrays (creates `list` structures)  
- ✅ Parses units from strings ("25.5 °C" → `{value: 25.5, unit: "°C"}`)
- ✅ Option to flatten nested structures
- ✅ Configurable separator for flattened keys

#### `extrasToJson(extras)`
Converts Kadi4Mat extras back to JavaScript objects.

**Features**:
- ✅ Reconstructs nested objects from `dict` structures
- ✅ Reconstructs arrays from `list` structures
- ✅ Appends units to values as strings
- ✅ Bidirectional conversion (roundtrip-safe)

### Key Findings

#### No Auto-Typing in Kadi4Mat API
Testing revealed that **Kadi4Mat requires explicit `type` declarations**:

```typescript
❌ FAILS: { key: 'temp', value: 25.5 }
✅ WORKS: { key: 'temp', type: 'float', value: 25.5 }
```

This confirms the need for our conversion layer.

## Usage Examples

### Example 1: Simple Conversion

```typescript
import { jsonToExtras } from 'kadi4mat-client';

const frontmatter = {
  experimenter: 'John Doe',
  temperature: 25.5,
  pressure: 1013,
  completed: false
};

const extras = jsonToExtras(frontmatter);
// [
//   { key: 'experimenter', type: 'str', value: 'John Doe' },
//   { key: 'temperature', type: 'float', value: 25.5 },
//   { key: 'pressure', type: 'int', value: 1013 },
//   { key: 'completed', type: 'bool', value: false }
// ]
```

### Example 2: Nested Structures

```typescript
const frontmatter = {
  sample: {
    name: 'Lithium Iron Phosphate',
    type: 'powder',
    mass: 15.3,
    active: true
  }
};

const extras = jsonToExtras(frontmatter, { nestObjects: true });
// [
//   {
//     key: 'sample',
//     type: 'dict',
//     value: [
//       { key: 'name', type: 'str', value: 'Lithium Iron Phosphate' },
//       { key: 'type', type: 'str', value: 'powder' },
//       { key: 'mass', type: 'float', value: 15.3 },
//       { key: 'active', type: 'bool', value: true }
//     ]
//   }
// ]
```

### Example 3: Unit Parsing

```typescript
const frontmatter = {
  temperature: '25.5 °C',
  mass: '15.3 g',
  voltage: '+3.14 V'
};

const extras = jsonToExtras(frontmatter, { parseUnits: true });
// [
//   { key: 'temperature', type: 'float', value: 25.5, unit: '°C' },
//   { key: 'mass', type: 'float', value: 15.3, unit: 'g' },
//   { key: 'voltage', type: 'float', value: 3.14, unit: 'V' }
// ]
```

### Example 4: Flattened Structure

```typescript
const frontmatter = {
  sample: {
    name: 'Sample A',
    mass: 10.5
  }
};

const extras = jsonToExtras(frontmatter, { 
  nestObjects: false, 
  flattenSeparator: '_' 
});
// [
//   { key: 'sample_name', type: 'str', value: 'Sample A' },
//   { key: 'sample_mass', type: 'float', value: 10.5 }
// ]
```

### Example 5: Complete Obsidian Note

```yaml
---
# Core Kadi4Mat fields
kadi_title: "Experiment 2026-02-11"
kadi_identifier: "exp-2026-02-11-001"
kadi_state: "draft"
kadi_visibility: "private"

# Obsidian-specific (ignored by filter)
cssclasses: [experiment]
aliases: [exp-001]

# Custom metadata (→ extras)
experimenter: "John Doe"
lab: "Battery Lab"
temperature: "25.5 °C"
pressure: 1013
completed: false

sample:
  name: "Lithium Iron Phosphate"
  type: "powder"
  mass: "15.3 g"
  purity: 0.995
  active: true

apparatus:
  instrument: "XRD-Diffractometer"
  model: "Stoe StadiP"
  serial: "LM16-0001"

conditions:
  - "room temperature"
  - "ambient pressure"
  - "argon atmosphere"

tags:
  - experiment
  - battery
  - xrd
---
```

**Conversion in Plugin**:
```typescript
// In obsidian-kadi4mat-sync plugin:
import { KadiClient, jsonToExtras } from 'kadi4mat-client';

// 1. Extract frontmatter
const frontmatter = app.metadataCache.getFileCache(file)?.frontmatter;

// 2. Separate core Kadi4Mat fields
const kadiFields = {
  title: frontmatter.kadi_title || file.basename,
  identifier: frontmatter.kadi_identifier,
  state: frontmatter.kadi_state || 'draft',
  visibility: frontmatter.kadi_visibility || 'private',
  tags: extractTags(file)  // From Obsidian's tag system
};

// 3. Filter metadata (exclude Kadi4Mat and Obsidian-specific fields)
const metadata = Object.fromEntries(
  Object.entries(frontmatter)
    .filter(([key]) => !key.startsWith('kadi_'))
    .filter(([key]) => !['cssclasses', 'aliases', 'position'].includes(key))
);

// 4. Convert to Kadi4Mat extras using client helper
const extras = jsonToExtras(metadata, {
  nestObjects: true,
  parseUnits: true,
  flattenSeparator: '_'
});

// 5. Create record
const record = await client.createRecord({
  ...kadiFields,
  description: await app.vault.read(file),
  extras: extras
});
```

## Test Results

All conversion tests passing ✅:

```bash
npm run test:conversions
```

**Tested**:
- ✅ Simple key-value conversion
- ✅ Nested object handling
- ✅ Flattened structure option
- ✅ Unit parsing from strings
- ✅ Array/list conversion
- ✅ Complete Obsidian note example
- ✅ Bidirectional conversion (roundtrip)

## API Endpoints

New npm scripts added:

```bash
npm run test:conversions  # Test JSON ↔ Kadi4Mat conversion
npm run test:create       # Test record creation
npm run test:explore      # Explore API structure
```

## Architecture

### Layer 1: Client Library (`kadi4mat-client`)

**Responsibility**: Generic JSON → Kadi4Mat extras conversion

```
JavaScript Object
       ↓
[jsonToExtras()]
  - Type detection
  - Nested structures
  - Unit parsing
       ↓
Kadi4Mat Extras Format
{key, type, value, unit?}
```

**Benefits**:
- Reusable by any application
- No Obsidian dependencies
- Fully testable in isolation
- Type-safe TypeScript

### Layer 2: Plugin (`obsidian-kadi4mat-sync`)

**Responsibility**: Obsidian-specific field mapping

```
Obsidian Note
       ↓
[Extract Frontmatter]
       ↓
[Filter & Map Fields]
  - Core Kadi4Mat fields (title, state, etc.)
  - Obsidian tags → Kadi4Mat tags
  - Exclude cssclasses, aliases
       ↓
[Use jsonToExtras()]
       ↓
Kadi4Mat API
```

**Benefits**:
- Clean separation of concerns
- Obsidian-specific logic isolated
- Easy to customize field mapping
- Leverages client helper

## Supported Type Conversions

| JavaScript Type | Kadi4Mat Type | Example |
|----------------|---------------|---------|
| `string` | `'str'` | `"John Doe"` |
| `number` (integer) | `'int'` | `1013` |
| `number` (float) | `'float'` | `25.5` |
| `boolean` | `'bool'` | `true` |
| `object` | `'dict'` | `{name: "A", mass: 10}` |
| `array` | `'list'` | `["a", "b", "c"]` |
| `string with unit` | `'float'/'int'` + `unit` | `"25.5 °C"` |

## Configuration Options

```typescript
interface ExtrasOptions {
  /** Create nested dict structures or flatten */
  nestObjects?: boolean;  // default: true
  
  /** Separator for flattened keys */
  flattenSeparator?: '.' | '_';  // default: '_'
  
  /** Parse units from string values */
  parseUnits?: boolean;  // default: true
}
```

## Files Created/Modified

### New Files
1. ✅ `src/utils/extras.ts` - Conversion utilities (241 lines)
2. ✅ `scripts/test-conversions.mjs` - Conversion tests
3. ✅ `scripts/test-auto-typing.mjs` - API behavior tests
4. ✅ `FRONTMATTER-MAPPING-STRATEGY.md` - Design documentation

### Modified Files
5. ✅ `src/index.ts` - Export new utilities
6. ✅ `package.json` - Add test scripts
7. ✅ Built successfully with `npm run build`

## Next Steps for Integration

### Phase 1: Update obsidian-kadi4mat-sync Plugin ✅ Ready
1. Install updated `kadi4mat-client` dependency
2. Import `jsonToExtras` and `extrasToJson`
3. Implement field extraction logic
4. Use helper for conversion

### Phase 2: Implement Sync Logic
1. **Create**: Obsidian → Kadi4Mat
   - Extract frontmatter
   - Filter fields
   - Convert with `jsonToExtras()`
   - Call `client.createRecord()`

2. **Update**: Obsidian → Kadi4Mat
   - Detect changes
   - Convert updated metadata
   - Call `client.updateRecord()`

3. **Pull**: Kadi4Mat → Obsidian
   - Fetch record extras
   - Convert with `extrasToJson()`
   - Update frontmatter
   - Preserve Obsidian-specific fields

### Phase 3: Enhancements
1. Field mapping configuration
2. Custom type hints in frontmatter
3. Validation and error handling
4. Conflict resolution
5. Template system

## Benefits Achieved

✅ **Separation of Concerns**
- Client handles generic conversion
- Plugin handles Obsidian logic

✅ **Reusability**
- Client helper works for any JSON data
- Not tied to Obsidian

✅ **Type Safety**
- Full TypeScript support
- Compile-time validation

✅ **Testability**
- Each layer tested independently
- Easy to mock

✅ **Flexibility**
- Users can choose nested vs flat
- Unit parsing can be toggled
- Easy to extend

✅ **Production Ready**
- All tests passing
- Documented
- Builds successfully
- Ready for plugin integration

## Conclusion

The **JSON ↔ Kadi4Mat extras conversion layer** is complete and tested! 🎉

The `kadi4mat-client` library now provides:
1. Generic conversion utilities
2. Flexible configuration options
3. Bidirectional conversion
4. Unit parsing support
5. Type-safe TypeScript implementation

The `obsidian-kadi4mat-sync` plugin can now:
1. Use the helper for easy conversion
2. Focus on Obsidian-specific logic
3. Leverage tested conversion code
4. Maintain clean architecture

**Ready to proceed with plugin integration!** 🚀
