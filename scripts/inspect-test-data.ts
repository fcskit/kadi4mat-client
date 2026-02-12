#!/usr/bin/env node

/**
 * Inspect test records and collections to understand JSON structure
 */

import { KadiClient } from '../src';
import { loadConfig } from '../src/utils/config';

async function inspectTestData() {
  console.log('🔍 Inspecting Kadi4Mat test data...\n');

  try {
    const config = loadConfig();
    const client = new KadiClient(config);

    // Test connection
    console.log('Testing connection...');
    const user = await client.getCurrentUser();
    console.log(`✓ Connected as: ${user.username}\n`);

    // Get the test record by identifier
    console.log('📝 Fetching test record (@test-record-dummy-sample)...');
    try {
      const records = await client.listRecords({ per_page: 100 });
      const testRecord = records.results.find(r => r.identifier === 'test-record-dummy-sample');
      
      if (testRecord) {
        console.log('✓ Found test record!\n');
        console.log('Record structure:');
        console.log(JSON.stringify(testRecord, null, 2));
        console.log('\n' + '='.repeat(80) + '\n');
      } else {
        console.log('⚠️  Test record not found in first 100 records');
        console.log('Available records:');
        records.results.forEach(r => {
          console.log(`  - ${r.identifier}: ${r.title}`);
        });
        console.log('\n');
      }
    } catch (error: any) {
      console.error('Error fetching records:', error.message);
    }

    // Get the test collection
    console.log('📚 Fetching test collection (@dummy-collection)...');
    try {
      const collections = await client.listCollections({ per_page: 100 });
      const testCollection = collections.results.find(c => c.identifier === 'dummy-collection');
      
      if (testCollection) {
        console.log('✓ Found test collection!\n');
        console.log('Collection structure:');
        console.log(JSON.stringify(testCollection, null, 2));
        console.log('\n' + '='.repeat(80) + '\n');
      } else {
        console.log('⚠️  Test collection not found in first 100 collections');
        console.log('Available collections:');
        collections.results.forEach(c => {
          console.log(`  - ${c.identifier}: ${c.title}`);
        });
        console.log('\n');
      }
    } catch (error: any) {
      console.error('Error fetching collections:', error.message);
    }

    console.log('✅ Inspection complete!\n');

  } catch (error: any) {
    console.error('❌ Error:', error.message);
    if (error.statusCode) {
      console.error(`Status code: ${error.statusCode}`);
    }
    process.exit(1);
  }
}

inspectTestData();
