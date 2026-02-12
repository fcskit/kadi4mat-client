/**
 * Test Obsidian ELN format: {value: number, unit: string}
 * 
 * Run: npx tsx examples/test-unit-conversion.ts
 */

import { jsonToExtras, extrasToJson } from '../src/utils/extras.js';

console.log('🧪 Testing Obsidian ELN Unit Format Conversion\n');

// Test data with Obsidian ELN format
const testData = {
  'heating rate': { value: 2, unit: 'K/min' },
  'holding temperature': { value: 800, unit: '°C' },
  'holding time': { value: 300, unit: 'min' },
  'density': { value: 5.1, unit: 'g/cm3' },
  'total mass': { value: 3, unit: 'g' },
  // Regular values should still work
  'experimenter': 'John Doe',
  'temperature': 25.5,
  // Nested structures should still work
  'sample': {
    name: 'Test Sample',
    type: 'compound'
  }
};

console.log('📥 Input (Obsidian ELN format):');
console.log(JSON.stringify(testData, null, 2));
console.log();

// Convert to Kadi4Mat extras
const extras = jsonToExtras(testData, {
  nestObjects: true,
  parseUnits: true
});

console.log('📤 Output (Kadi4Mat extras format):');
console.log(JSON.stringify(extras, null, 2));
console.log();

// Verify the format
console.log('✅ Verification:\n');

const heatingRate = extras.find(e => e.key === 'heating rate');
console.log('heating rate:');
if (heatingRate && heatingRate.type !== 'dict') {
  console.log(`  ✓ Type: ${heatingRate.type} (not dict)`);
  console.log(`  ✓ Value: ${heatingRate.value}`);
  console.log(`  ✓ Unit: ${heatingRate.unit}`);
} else {
  console.log('  ✗ ERROR: Should be flat int/float, not dict!');
  console.log('  Got:', heatingRate);
}
console.log();

const density = extras.find(e => e.key === 'density');
console.log('density:');
if (density && density.type === 'float' && density.unit) {
  console.log(`  ✓ Type: ${density.type}`);
  console.log(`  ✓ Value: ${density.value}`);
  console.log(`  ✓ Unit: ${density.unit}`);
} else {
  console.log('  ✗ ERROR: Should be float with unit!');
  console.log('  Got:', density);
}
console.log();

// Test round-trip conversion
console.log('🔄 Round-trip conversion test:\n');
const reconstructed = extrasToJson(extras);
console.log('Reconstructed data:');
console.log(JSON.stringify(reconstructed, null, 2));
console.log();

// Verify round-trip
if (
  typeof reconstructed['heating rate'] === 'object' &&
  reconstructed['heating rate'] !== null &&
  'value' in reconstructed['heating rate'] &&
  'unit' in reconstructed['heating rate']
) {
  console.log('✓ Round-trip successful: heating rate preserved as {value, unit}');
} else {
  console.log('✗ Round-trip failed: heating rate not in correct format');
}

// Summary
console.log('\n📊 Summary:');
const unitsWithProperFormat = extras.filter(
  e => (e.type === 'int' || e.type === 'float') && e.unit && e.type !== 'dict'
).length;
console.log(`Found ${unitsWithProperFormat} fields with proper unit format (flat int/float with unit property)`);

const wrongFormat = extras.filter(
  e => e.type === 'dict' && 
  Array.isArray(e.value) && 
  e.value.some((v: any) => v.key === 'value' || v.key === 'unit')
).length;
if (wrongFormat > 0) {
  console.log(`⚠️  Found ${wrongFormat} fields with wrong format (nested dict instead of flat)`);
} else {
  console.log('✅ All unit fields use correct format!');
}
