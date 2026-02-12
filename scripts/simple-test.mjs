/**
 * Simple connection and data inspection test
 * Run with: node scripts/simple-test.mjs
 */

// Use CommonJS build instead
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { KadiClient } = require('../dist/cjs/index.cjs');

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env file manually
function loadEnv() {
  const envPath = path.join(__dirname, '../.env');
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const config = {};
  
  envContent.split('\n').forEach(line => {
    line = line.trim();
    if (line.startsWith('#') || !line) return;
    const [key, ...valueParts] = line.split('=');
    const value = valueParts.join('=').trim();
    
    if (key === 'KADI_HOST') config.host = value;
    if (key === 'KADI_PAT') config.pat = value;
    if (key === 'KADI_TIMEOUT') config.timeout = parseInt(value);
    if (key === 'KADI_VERIFY_SSL') config.verify = value === 'true';
  });
  
  return config;
}

async function main() {
  console.log('🔍 Testing Kadi4Mat connection...\n');

  try {
    // Load config
    const config = loadEnv();
    console.log(`Host: ${config.host}`);
    console.log(`PAT: ${config.pat.substring(0, 10)}...`);
    console.log();

    // Create client
    const client = new KadiClient(config);

    // Test connection
    console.log('👤 Getting user info...');
    const user = await client.getCurrentUser();
    console.log('User response:', JSON.stringify(user, null, 2));
    console.log(`✓ Connected as: ${user?.username} (${user?.display_name})`);
    console.log();

    // List records
    console.log('📝 Fetching records...');
    const records = await client.listRecords({ per_page: 50 });
    console.log('Records response:', JSON.stringify(records, null, 2).substring(0, 500));
    console.log(`✓ Found ${records?.total} total records`);
    console.log();

    // Find test record
    const testRecord = records.results.find(r => r.identifier === 'test-record-dummy-sample');
    if (testRecord) {
      console.log('📄 Test Record Structure (@test-record-dummy-sample):');
      console.log('='.repeat(80));
      console.log(JSON.stringify(testRecord, null, 2));
      console.log('='.repeat(80));
      console.log();
    } else {
      console.log('⚠️  Test record @test-record-dummy-sample not found');
      console.log('Available records:');
      records.results.slice(0, 10).forEach(r => {
        console.log(`  - ${r.identifier}: ${r.title}`);
      });
      console.log();
    }

    // List collections
    console.log('📚 Fetching collections...');
    const collections = await client.listCollections({ per_page: 50 });
    console.log(`✓ Found ${collections.total} total collections`);
    console.log();

    // Find test collection
    const testCollection = collections.results.find(c => c.identifier === 'dummy-collection');
    if (testCollection) {
      console.log('📦 Test Collection Structure (@dummy-collection):');
      console.log('='.repeat(80));
      console.log(JSON.stringify(testCollection, null, 2));
      console.log('='.repeat(80));
      console.log();
    } else {
      console.log('⚠️  Test collection @dummy-collection not found');
      console.log('Available collections:');
      collections.results.slice(0, 10).forEach(c => {
        console.log(`  - ${c.identifier}: ${c.title}`);
      });
      console.log();
    }

    console.log('✅ Test complete!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.statusCode) {
      console.error(`Status code: ${error.statusCode}`);
    }
    if (error.response) {
      console.error('Response:', error.response);
    }
    process.exit(1);
  }
}

main();
