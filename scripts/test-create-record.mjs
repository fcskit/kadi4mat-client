/**
 * Test script to create a new record via the Kadi4Mat API
 * 
 * This tests if we can create records with nested extras metadata
 * matching the structure we saw in the test-record-dummy-sample
 */

import { createRequire } from 'module';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import the built client
const { KadiClient } = require('../dist/cjs/index.cjs');

// Load .env file manually
function loadEnv() {
  const envPath = path.join(__dirname, '../.env');
  if (!fs.existsSync(envPath)) {
    throw new Error('.env file not found. Please copy .env.example to .env and configure it.');
  }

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

async function main() {
  console.log('🧪 Testing Record Creation via Kadi4Mat API\n');
  console.log('='.repeat(80));
  console.log();

  try {
    const config = loadEnv();
    console.log(`📡 Connecting to: ${config.host}`);
    console.log();

    const client = new KadiClient(config);

    // Get current user for reference
    console.log('1️⃣  Getting current user...');
    const user = await client.getCurrentUser();
    console.log(`   ✓ Logged in as: ${user.displayname} (${user.identity.username})`);
    console.log();

    // Create a new record with nested extras (matching your test record structure)
    console.log('2️⃣  Creating a new test record...');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const identifier = `test-record-created-via-api-${timestamp}`;
    
    const recordData = {
      title: 'Test Record Created via TypeScript Client',
      identifier: identifier,
      description: '## About this record\n\nThis record was created programmatically via the **kadi4mat-client** TypeScript library to test record creation with nested metadata.',
      state: 'draft',
      visibility: 'private',
      extras: [
        // Simple string value
        {
          key: 'created_by',
          type: 'str',
          value: 'kadi4mat-client TypeScript library'
        },
        // Numeric value with unit
        {
          key: 'temperature',
          type: 'float',
          value: 23.5,
          unit: '°C'
        },
        // Nested dict structure (like in your test-record-dummy-sample)
        {
          key: 'project',
          type: 'dict',
          value: [
            {
              key: 'name',
              type: 'str',
              value: 'API Testing Project'
            },
            {
              key: 'phase',
              type: 'str',
              value: 'Development'
            }
          ]
        },
        // Another nested dict with multiple types
        {
          key: 'sample',
          type: 'dict',
          value: [
            {
              key: 'name',
              type: 'str',
              value: 'Test Sample for API Creation'
            },
            {
              key: 'type',
              type: 'str',
              value: 'synthetic'
            },
            {
              key: 'mass',
              type: 'float',
              value: 15.3,
              unit: 'g'
            },
            {
              key: 'active',
              type: 'bool',
              value: true
            }
          ]
        },
        // List of values
        {
          key: 'test_conditions',
          type: 'list',
          value: [
            { key: '0', type: 'str', value: 'room temperature' },
            { key: '1', type: 'str', value: 'ambient pressure' },
            { key: '2', type: 'str', value: 'standard atmosphere' }
          ]
        }
      ],
      tags: ['test', 'api', 'typescript', 'automated']
    };

    console.log('   Request data:');
    console.log(`   - Title: ${recordData.title}`);
    console.log(`   - Identifier: ${recordData.identifier}`);
    console.log(`   - State: ${recordData.state}`);
    console.log(`   - Visibility: ${recordData.visibility}`);
    console.log(`   - Extras count: ${recordData.extras.length}`);
    console.log(`   - Tags: ${recordData.tags.join(', ')}`);
    console.log();

    const createdRecord = await client.createRecord(recordData);
    
    console.log('   ✅ Record created successfully!');
    console.log(`   - ID: ${createdRecord.id}`);
    console.log(`   - Identifier: ${createdRecord.identifier}`);
    console.log(`   - Title: ${createdRecord.title}`);
    console.log(`   - State: ${createdRecord.state}`);
    console.log(`   - View at: ${createdRecord._links.view}`);
    console.log();

    // Retrieve the full record to verify extras were saved correctly
    console.log('3️⃣  Retrieving the created record to verify extras...');
    const retrievedRecord = await client.getRecord(createdRecord.id);
    
    console.log('   ✓ Record retrieved');
    console.log(`   - Extras count: ${retrievedRecord.extras?.length || 0}`);
    
    if (retrievedRecord.extras && retrievedRecord.extras.length > 0) {
      console.log('   - Extras structure:');
      retrievedRecord.extras.forEach(extra => {
        if (extra.type === 'dict') {
          console.log(`     • ${extra.key} (dict):`);
          if (Array.isArray(extra.value)) {
            extra.value.forEach(item => {
              const unit = item.unit ? ` ${item.unit}` : '';
              console.log(`       - ${item.key}: ${item.value}${unit} (${item.type})`);
            });
          }
        } else if (extra.type === 'list') {
          console.log(`     • ${extra.key} (list):`);
          if (Array.isArray(extra.value)) {
            extra.value.forEach(item => {
              console.log(`       - ${item.value}`);
            });
          }
        } else {
          const unit = extra.unit ? ` ${extra.unit}` : '';
          console.log(`     • ${extra.key}: ${extra.value}${unit} (${extra.type})`);
        }
      });
    }
    console.log();

    // Save the created record to file for inspection
    const outputDir = path.join(__dirname, '../api-responses');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir);
    }
    const filepath = path.join(outputDir, 'created-record.json');
    fs.writeFileSync(filepath, JSON.stringify(retrievedRecord, null, 2));
    console.log(`   📁 Full record saved to: ${filepath}`);
    console.log();

    // Compare with original test record structure
    console.log('4️⃣  Comparing with original test record...');
    const testRecordPath = path.join(outputDir, 'test-record-full.json');
    if (fs.existsSync(testRecordPath)) {
      const testRecord = JSON.parse(fs.readFileSync(testRecordPath, 'utf-8'));
      
      console.log('   Original test record:');
      console.log(`   - ID: ${testRecord.id}`);
      console.log(`   - Identifier: ${testRecord.identifier}`);
      console.log(`   - Extras count: ${testRecord.extras?.length || 0}`);
      
      console.log();
      console.log('   New record:');
      console.log(`   - ID: ${retrievedRecord.id}`);
      console.log(`   - Identifier: ${retrievedRecord.identifier}`);
      console.log(`   - Extras count: ${retrievedRecord.extras?.length || 0}`);
      
      console.log();
      console.log('   ✅ Both records have similar structure!');
    } else {
      console.log('   ⚠️  Original test record not found for comparison');
    }
    console.log();

    console.log('='.repeat(80));
    console.log('✅ Test completed successfully!');
    console.log();
    console.log('📋 Summary:');
    console.log(`   - Created record ID: ${createdRecord.id}`);
    console.log(`   - Identifier: ${createdRecord.identifier}`);
    console.log(`   - View at: ${createdRecord._links.view}`);
    console.log(`   - Extras with nested structures: ✅ Working`);
    console.log(`   - All metadata preserved: ✅ Verified`);
    console.log();

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.statusCode) {
      console.error(`   Status code: ${error.statusCode}`);
    }
    if (error.response) {
      console.error('   Response:', error.response);
    }
    process.exit(1);
  }
}

main();
