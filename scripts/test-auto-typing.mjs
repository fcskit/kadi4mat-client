/**
 * Test script to explore Kadi4Mat's auto-typing behavior
 * 
 * This script tests what happens when we send extras in different formats:
 * 1. With explicit type declarations (current approach)
 * 2. With simple key-value pairs (like Obsidian frontmatter)
 * 3. Mixed formats
 */

import { createRequire } from 'module';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { KadiClient } = require('../dist/cjs/index.cjs');

function loadEnv() {
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const config = {};

  envContent.split('\n').forEach(line => {
    line = line.trim();
    if (!line || line.startsWith('#')) return;
    
    const [key, ...valueParts] = line.split('=');
    const value = valueParts.join('=').trim();
    
    if (key === 'KADI_HOST') config.host = value;
    else if (key === 'KADI_PAT') config.pat = value;
    else if (key === 'KADI_TIMEOUT') config.timeout = parseInt(value);
    else if (key === 'KADI_VERIFY_SSL') config.verify = value.toLowerCase() === 'true';
  });

  return config;
}

async function testAutoTyping() {
  console.log('🧪 Testing Kadi4Mat Auto-Typing Behavior\n');
  console.log('='.repeat(80));
  console.log();

  const config = loadEnv();
  const client = new KadiClient(config);

  const user = await client.getCurrentUser();
  console.log(`📡 Connected as: ${user.displayname}`);
  console.log();

  // Test 1: Try sending extras WITHOUT explicit type declarations
  console.log('TEST 1: Simple key-value pairs (like Obsidian frontmatter)');
  console.log('-'.repeat(80));
  
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const test1Data = {
      title: 'Auto-Typing Test 1 - Simple Key-Value',
      identifier: `autotest-1-simple-${timestamp}`,
      description: 'Testing if Kadi4Mat accepts simple JSON key-value pairs',
      state: 'draft',
      visibility: 'private',
      extras: [
        // Try WITHOUT type declarations - will this work?
        { key: 'experimenter', value: 'John Doe' },
        { key: 'temperature', value: 25.5 },
        { key: 'pressure', value: 1013 },
        { key: 'completed', value: true }
      ]
    };

    console.log('Sending extras WITHOUT type declarations:');
    test1Data.extras.forEach(e => {
      console.log(`  - ${e.key}: ${e.value} (${typeof e.value})`);
    });
    console.log();

    const record1 = await client.createRecord(test1Data);
    console.log('✅ SUCCESS! Record created:', record1.id);
    console.log();

    // Retrieve to see what types were assigned
    const retrieved1 = await client.getRecord(record1.id);
    console.log('Retrieved extras with auto-assigned types:');
    retrieved1.extras?.forEach(e => {
      const val = typeof e.value === 'object' ? JSON.stringify(e.value) : e.value;
      console.log(`  - ${e.key}: ${val} (type: ${e.type})`);
    });
    console.log();

  } catch (error) {
    console.log('❌ FAILED:', error.message);
    if (error.response) {
      console.log('Response:', JSON.stringify(error.response, null, 2));
    }
    console.log();
  }

  // Test 2: Try sending nested objects WITHOUT type declarations
  console.log('TEST 2: Nested objects (like Obsidian nested frontmatter)');
  console.log('-'.repeat(80));
  
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const test2Data = {
      title: 'Auto-Typing Test 2 - Nested Objects',
      identifier: `autotest-2-nested-${timestamp}`,
      description: 'Testing if Kadi4Mat accepts nested JSON objects',
      state: 'draft',
      visibility: 'private',
      extras: [
        // Try nested object WITHOUT explicit structure
        { 
          key: 'sample',
          value: {
            name: 'Sample A',
            type: 'powder',
            mass: 10.5
          }
        }
      ]
    };

    console.log('Sending nested object WITHOUT type declarations:');
    console.log('  sample:', JSON.stringify(test2Data.extras[0].value, null, 2));
    console.log();

    const record2 = await client.createRecord(test2Data);
    console.log('✅ SUCCESS! Record created:', record2.id);
    console.log();

    const retrieved2 = await client.getRecord(record2.id);
    console.log('Retrieved nested structure:');
    console.log(JSON.stringify(retrieved2.extras, null, 2));
    console.log();

  } catch (error) {
    console.log('❌ FAILED:', error.message);
    if (error.response) {
      console.log('Response:', JSON.stringify(error.response, null, 2));
    }
    console.log();
  }

  // Test 3: Try sending array WITHOUT type declarations
  console.log('TEST 3: Arrays (like Obsidian list frontmatter)');
  console.log('-'.repeat(80));
  
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const test3Data = {
      title: 'Auto-Typing Test 3 - Arrays',
      identifier: `autotest-3-arrays-${timestamp}`,
      description: 'Testing if Kadi4Mat accepts arrays',
      state: 'draft',
      visibility: 'private',
      extras: [
        { 
          key: 'conditions',
          value: ['room temperature', 'ambient pressure', 'dry nitrogen']
        }
      ]
    };

    console.log('Sending array WITHOUT type declarations:');
    console.log('  conditions:', test3Data.extras[0].value);
    console.log();

    const record3 = await client.createRecord(test3Data);
    console.log('✅ SUCCESS! Record created:', record3.id);
    console.log();

    const retrieved3 = await client.getRecord(record3.id);
    console.log('Retrieved array structure:');
    console.log(JSON.stringify(retrieved3.extras, null, 2));
    console.log();

  } catch (error) {
    console.log('❌ FAILED:', error.message);
    if (error.response) {
      console.log('Response:', JSON.stringify(error.response, null, 2));
    }
    console.log();
  }

  // Test 4: Mixed explicit and implicit typing
  console.log('TEST 4: Mixed explicit and auto-typing');
  console.log('-'.repeat(80));
  
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const test4Data = {
      title: 'Auto-Typing Test 4 - Mixed',
      identifier: `autotest-4-mixed-${timestamp}`,
      description: 'Testing mixed explicit and implicit typing',
      state: 'draft',
      visibility: 'private',
      extras: [
        // Without type
        { key: 'name', value: 'Test Sample' },
        // With type
        { key: 'temperature', type: 'float', value: 25.5, unit: '°C' },
        // Without type but with unit
        { key: 'pressure', value: 1013, unit: 'mbar' }
      ]
    };

    console.log('Sending mixed format:');
    test4Data.extras.forEach(e => {
      const parts = [`${e.key}: ${e.value}`];
      if (e.type) parts.push(`type: ${e.type}`);
      if (e.unit) parts.push(`unit: ${e.unit}`);
      console.log(`  - ${parts.join(', ')}`);
    });
    console.log();

    const record4 = await client.createRecord(test4Data);
    console.log('✅ SUCCESS! Record created:', record4.id);
    console.log();

    const retrieved4 = await client.getRecord(record4.id);
    console.log('Retrieved mixed structure:');
    retrieved4.extras?.forEach(e => {
      const parts = [`${e.key}: ${e.value} (${e.type})`];
      if (e.unit) parts.push(`unit: ${e.unit}`);
      console.log(`  - ${parts.join(', ')}`);
    });
    console.log();

  } catch (error) {
    console.log('❌ FAILED:', error.message);
    if (error.response) {
      console.log('Response:', JSON.stringify(error.response, null, 2));
    }
    console.log();
  }

  console.log('='.repeat(80));
  console.log('✅ Auto-typing tests complete!');
  console.log();
}

testAutoTyping().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
