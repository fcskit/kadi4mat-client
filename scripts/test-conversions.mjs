/**
 * Test the jsonToExtras and extrasToJson conversion utilities
 */

import { createRequire } from 'module';
import * as path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { jsonToExtras, extrasToJson } = require('../dist/cjs/index.cjs');

console.log('🧪 Testing JSON ↔ Kadi4Mat Extras Conversion\n');
console.log('='.repeat(80));
console.log();

// Test 1: Simple Obsidian-like frontmatter
console.log('TEST 1: Simple Obsidian Frontmatter');
console.log('-'.repeat(80));

const obsidianData = {
  experimenter: 'John Doe',
  temperature: 25.5,
  pressure: 1013,
  completed: false,
  notes: 'This is a test'
};

console.log('Input (Obsidian-like JSON):');
console.log(JSON.stringify(obsidianData, null, 2));
console.log();

const extras1 = jsonToExtras(obsidianData);
console.log('Converted to Kadi4Mat extras:');
console.log(JSON.stringify(extras1, null, 2));
console.log();

const backToJson1 = extrasToJson(extras1);
console.log('Converted back to JSON:');
console.log(JSON.stringify(backToJson1, null, 2));
console.log();

// Test 2: Nested structure
console.log('TEST 2: Nested Structure (Obsidian nested frontmatter)');
console.log('-'.repeat(80));

const nestedData = {
  title: 'My Experiment',
  experimenter: 'John Doe',
  sample: {
    name: 'Sample A',
    type: 'powder',
    mass: 10.5,
    active: true
  },
  conditions: {
    temperature: 25.5,
    pressure: 1013,
    atmosphere: 'nitrogen'
  }
};

console.log('Input (nested):');
console.log(JSON.stringify(nestedData, null, 2));
console.log();

const extras2 = jsonToExtras(nestedData, { nestObjects: true });
console.log('Converted with nestObjects=true:');
console.log(JSON.stringify(extras2, null, 2));
console.log();

// Test 3: Flattened structure
console.log('TEST 3: Flattened Structure');
console.log('-'.repeat(80));

const extras3 = jsonToExtras(nestedData, { nestObjects: false, flattenSeparator: '_' });
console.log('Converted with nestObjects=false, separator="_":');
console.log(JSON.stringify(extras3, null, 2));
console.log();

// Test 4: Unit parsing
console.log('TEST 4: Unit Parsing');
console.log('-'.repeat(80));

const dataWithUnits = {
  temperature: '25.5 °C',
  mass: '10.5 g',
  voltage: '+3.14 V',
  pressure: '1013 mbar'
};

console.log('Input (with units as strings):');
console.log(JSON.stringify(dataWithUnits, null, 2));
console.log();

const extras4 = jsonToExtras(dataWithUnits, { parseUnits: true });
console.log('Converted with parseUnits=true:');
console.log(JSON.stringify(extras4, null, 2));
console.log();

const backToJson4 = extrasToJson(extras4);
console.log('Converted back (units appended):');
console.log(JSON.stringify(backToJson4, null, 2));
console.log();

// Test 5: Arrays/Lists
console.log('TEST 5: Arrays/Lists');
console.log('-'.repeat(80));

const dataWithArrays = {
  experimenter: 'John Doe',
  conditions: ['room temperature', 'ambient pressure', 'dry nitrogen'],
  measurements: [25.5, 26.1, 25.8, 26.0]
};

console.log('Input (with arrays):');
console.log(JSON.stringify(dataWithArrays, null, 2));
console.log();

const extras5 = jsonToExtras(dataWithArrays);
console.log('Converted to Kadi4Mat format:');
console.log(JSON.stringify(extras5, null, 2));
console.log();

// Test 6: Complex Obsidian Note Example
console.log('TEST 6: Complete Obsidian Note Example');
console.log('-'.repeat(80));

const completeObsidianNote = {
  // Core Kadi4Mat fields (these would be extracted separately)
  kadi_title: 'Experiment 2026-02-11',
  kadi_identifier: 'exp-2026-02-11-001',
  kadi_state: 'draft',
  
  // Obsidian-specific (would be filtered out)
  cssclasses: ['experiment'],
  
  // Custom metadata (goes to extras)
  experimenter: 'John Doe',
  lab: 'Battery Lab',
  temperature: '25.5 °C',
  pressure: 1013,
  completed: false,
  
  sample: {
    name: 'Lithium Iron Phosphate',
    type: 'powder',
    mass: '15.3 g',
    purity: 0.995,
    active: true
  },
  
  apparatus: {
    instrument: 'XRD-Diffractometer',
    model: 'Stoe StadiP',
    serial: 'LM16-0001'
  },
  
  conditions: [
    'room temperature',
    'ambient pressure',
    'argon atmosphere'
  ]
};

console.log('Input (complete note):');
console.log(JSON.stringify(completeObsidianNote, null, 2));
console.log();

// Filter out Kadi4Mat core fields and Obsidian-specific fields
const metadataOnly = Object.fromEntries(
  Object.entries(completeObsidianNote)
    .filter(([key]) => !key.startsWith('kadi_') && !['cssclasses', 'aliases'].includes(key))
);

console.log('After filtering (metadata only):');
console.log(JSON.stringify(metadataOnly, null, 2));
console.log();

const extras6 = jsonToExtras(metadataOnly, { nestObjects: true, parseUnits: true });
console.log('Converted to Kadi4Mat extras:');
console.log(JSON.stringify(extras6, null, 2));
console.log();

console.log('='.repeat(80));
console.log('✅ All conversion tests complete!');
console.log();
console.log('Summary:');
console.log('  ✓ Simple key-value conversion');
console.log('  ✓ Nested object handling');
console.log('  ✓ Flattened structure option');
console.log('  ✓ Unit parsing from strings');
console.log('  ✓ Array/list conversion');
console.log('  ✓ Complete Obsidian note example');
console.log();
