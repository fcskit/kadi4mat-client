/**
 * Comprehensive API Structure Explorer
 * Retrieves actual API responses to understand the real data structure
 * Run with: node scripts/explore-api.mjs
 */

// Use CommonJS build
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

function saveToFile(filename, data) {
  const outputDir = path.join(__dirname, '../api-responses');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }
  const filepath = path.join(outputDir, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
  console.log(`   Saved to: ${filepath}`);
}

async function main() {
  console.log('🔍 Kadi4Mat API Structure Explorer\n');
  console.log('='.repeat(80));
  console.log();

  try {
    const config = loadEnv();
    console.log(`📡 Connecting to: ${config.host}`);
    console.log();

    const client = new KadiClient(config);

    // 1. Get Current User
    console.log('1️⃣  Getting current user...');
    const userResponse = await client.getCurrentUser();
    console.log('   ✓ User retrieved');
    console.log(`   Username: ${userResponse?.identity?.username || 'N/A'}`);
    console.log(`   Display name: ${userResponse?.displayname || 'N/A'}`);
    saveToFile('user.json', userResponse);
    console.log();

    // 2. List Records (paginated)
    console.log('2️⃣  Listing records (first page)...');
    const recordsResponse = await client.listRecords({ per_page: 10 });
    console.log('   Raw response keys:', Object.keys(recordsResponse || {}));
    
    // Try different possible structures
    let records = [];
    if (recordsResponse?.items) {
      records = recordsResponse.items;
      console.log(`   ✓ Found ${records.length} records in 'items' field`);
    } else if (recordsResponse?.results) {
      records = recordsResponse.results;
      console.log(`   ✓ Found ${records.length} records in 'results' field`);
    } else if (recordsResponse?._embedded?.records) {
      records = recordsResponse._embedded.records;
      console.log(`   ✓ Found ${records.length} records in '_embedded.records' field`);
    } else if (Array.isArray(recordsResponse)) {
      records = recordsResponse;
      console.log(`   ✓ Response is array with ${records.length} records`);
    } else {
      console.log('   ⚠️  Could not find records array in response');
    }
    
    saveToFile('records-list.json', recordsResponse);
    
    if (records.length > 0) {
      console.log('   Sample record identifiers:');
      records.slice(0, 5).forEach(r => {
        console.log(`     - ${r?.identifier || r?.id}: ${r?.title}`);
      });
    }
    console.log();

    // 3. Find and retrieve test record
    console.log('3️⃣  Looking for test record (@test-record-dummy-sample)...');
    const testRecord = records.find(r => r?.identifier === 'test-record-dummy-sample');
    
    if (testRecord) {
      console.log(`   ✓ Found test record! ID: ${testRecord.id}`);
      
      // Get full record details
      console.log('   Fetching full record details...');
      const fullRecord = await client.getRecord(testRecord.id);
      console.log('   ✓ Full record retrieved');
      console.log(`   Title: ${fullRecord?.title}`);
      console.log(`   State: ${fullRecord?.state}`);
      console.log(`   Has extras: ${fullRecord?.extras ? 'Yes' : 'No'}`);
      if (fullRecord?.extras) {
        console.log(`   Extras count: ${Array.isArray(fullRecord.extras) ? fullRecord.extras.length : Object.keys(fullRecord.extras).length}`);
      }
      saveToFile('test-record-full.json', fullRecord);
    } else {
      console.log('   ⚠️  Test record not found in first page');
    }
    console.log();

    // 4. List Collections
    console.log('4️⃣  Listing collections (first page)...');
    const collectionsResponse = await client.listCollections({ per_page: 10 });
    console.log('   Raw response keys:', Object.keys(collectionsResponse || {}));
    
    let collections = [];
    if (collectionsResponse?.items) {
      collections = collectionsResponse.items;
      console.log(`   ✓ Found ${collections.length} collections in 'items' field`);
    } else if (collectionsResponse?.results) {
      collections = collectionsResponse.results;
      console.log(`   ✓ Found ${collections.length} collections in 'results' field`);
    } else if (collectionsResponse?._embedded?.collections) {
      collections = collectionsResponse._embedded.collections;
      console.log(`   ✓ Found ${collections.length} collections in '_embedded.collections' field`);
    } else if (Array.isArray(collectionsResponse)) {
      collections = collectionsResponse;
      console.log(`   ✓ Response is array with ${collections.length} collections`);
    } else {
      console.log('   ⚠️  Could not find collections array in response');
    }
    
    saveToFile('collections-list.json', collectionsResponse);
    
    if (collections.length > 0) {
      console.log('   Sample collection identifiers:');
      collections.slice(0, 5).forEach(c => {
        console.log(`     - ${c?.identifier || c?.id}: ${c?.title}`);
      });
    }
    console.log();

    // 5. Find and retrieve test collection
    console.log('5️⃣  Looking for test collection (@dummy-collection)...');
    const testCollection = collections.find(c => c?.identifier === 'dummy-collection');
    
    if (testCollection) {
      console.log(`   ✓ Found test collection! ID: ${testCollection.id}`);
      
      // Get full collection details
      console.log('   Fetching full collection details...');
      const fullCollection = await client.getCollection(testCollection.id);
      console.log('   ✓ Full collection retrieved');
      console.log(`   Title: ${fullCollection?.title}`);
      console.log(`   Description: ${fullCollection?.description || 'N/A'}`);
      saveToFile('test-collection-full.json', fullCollection);
    } else {
      console.log('   ⚠️  Test collection not found in first page');
    }
    console.log();

    // 6. List Templates
    console.log('6️⃣  Listing templates...');
    try {
      const templatesResponse = await client.listTemplates({ per_page: 10 });
      console.log('   Raw response keys:', Object.keys(templatesResponse || {}));
      
      let templates = [];
      if (templatesResponse?.items) {
        templates = templatesResponse.items;
        console.log(`   ✓ Found ${templates.length} templates in 'items' field`);
      } else if (templatesResponse?.results) {
        templates = templatesResponse.results;
        console.log(`   ✓ Found ${templates.length} templates in 'results' field`);
      } else if (Array.isArray(templatesResponse)) {
        templates = templatesResponse;
        console.log(`   ✓ Response is array with ${templates.length} templates`);
      } else {
        console.log('   ⚠️  Could not find templates array in response');
      }
      
      saveToFile('templates-list.json', templatesResponse);
      console.log('   ✓ Templates retrieved');
    } catch (error) {
      console.log(`   ⚠️  Error retrieving templates: ${error.message}`);
    }
    console.log();

    console.log('='.repeat(80));
    console.log('✅ Exploration complete!');
    console.log();
    console.log('📁 All responses saved to: api-responses/');
    console.log('   Review these files to understand the actual API structure.');
    console.log();

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.statusCode) {
      console.error(`   Status code: ${error.statusCode}`);
    }
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }
    process.exit(1);
  }
}

main();
