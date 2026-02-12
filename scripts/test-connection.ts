#!/usr/bin/env node

/**
 * Quick test script to verify Kadi4Mat connection
 * 
 * Usage:
 *   npm run test:connection
 * 
 * Or directly:
 *   npx ts-node scripts/test-connection.ts
 */

import { KadiClient } from '../src';
import { loadConfig } from '../src/utils/config';

async function testConnection() {
  console.log('🔍 Testing Kadi4Mat connection...\n');

  try {
    // Load configuration
    console.log('📝 Loading configuration from .env...');
    const config = loadConfig();
    console.log(`   Host: ${config.host}`);
    console.log(`   PAT: ${config.pat.substring(0, 8)}...`);
    console.log();

    // Initialize client
    console.log('🚀 Initializing Kadi4Mat client...');
    const client = new KadiClient(config);
    console.log('   ✓ Client initialized');
    console.log();

    // Test connection by getting current user
    console.log('👤 Getting current user information...');
    const user = await client.getCurrentUser();
    console.log('   ✓ Connection successful!');
    console.log();

    // Display user info
    console.log('📊 User Information:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Username: ${user.username}`);
    console.log(`   Display Name: ${user.display_name || 'N/A'}`);
    console.log(`   Email: ${user.email || 'N/A'}`);
    console.log();

    // Test listing records
    console.log('📚 Testing records API...');
    const records = await client.listRecords({ per_page: 5 });
    console.log(`   ✓ Found ${records.total} total records`);
    console.log(`   ✓ Retrieved ${records.results.length} records (page 1)`);
    
    if (records.results.length > 0) {
      console.log();
      console.log('   Sample records:');
      records.results.forEach((record, index) => {
        console.log(`   ${index + 1}. ${record.title} (ID: ${record.id}, State: ${record.state})`);
      });
    }
    console.log();

    console.log('✅ All tests passed! Your Kadi4Mat connection is working correctly.\n');
    return true;

  } catch (error: any) {
    console.error('❌ Connection test failed!\n');
    
    if (error.message?.includes('.env file not found')) {
      console.error('📋 Setup required:');
      console.error('   1. Copy .env.example to .env');
      console.error('   2. Edit .env and fill in your credentials:');
      console.error('      - KADI_HOST: Your Kadi4Mat instance URL');
      console.error('      - KADI_PAT: Your Personal Access Token');
    } else if (error.message?.includes('Please replace KADI_PAT')) {
      console.error('🔑 Token configuration required:');
      console.error('   Edit .env and replace the placeholder with your actual PAT');
      console.error('   Get your PAT from: Kadi4Mat → User Settings → Personal Access Tokens');
    } else {
      console.error('Error details:');
      console.error(`   ${error.message}`);
      
      if (error.statusCode) {
        console.error(`   Status code: ${error.statusCode}`);
      }
    }
    console.error();
    return false;
  }
}

// Run the test
testConnection().then(success => {
  process.exit(success ? 0 : 1);
});
