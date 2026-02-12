/**
 * Query existing Kadi4Mat records to understand field formats
 * Run with: npx tsx test-query-records.ts
 */

import { KadiClient } from './src/index.js';

async function queryRecords() {
    const client = new KadiClient({
        host: 'https://kadi4mat.postlithiumstorage.org',
        pat: process.env.KADI_PAT || '',
    });

    try {
        console.log('🔍 Querying existing records...\n');

        // Get all records (or first page)
        const response = await client.listRecords({ per_page: 10 });
        const records = response.items;

        console.log(`📊 Found ${records.length} records\n`);

        // Display detailed info for each record
        for (const record of records) {
            console.log('━'.repeat(80));
            console.log(`\n📄 Record: ${record.title} (ID: ${record.id})`);
            console.log(`   Identifier: ${record.identifier || 'N/A'}`);
            console.log(`   State: ${record.state || 'N/A'}`);
            console.log(`   License: ${record.license || 'N/A'}`);
            console.log(`   Created: ${record.created_at || 'N/A'}`);
            console.log(`   Last Modified: ${record.last_modified || 'N/A'}`);
            
            if (record.tags && record.tags.length > 0) {
                console.log(`   Tags: ${record.tags.join(', ')}`);
            }
            
            if (record.extras && record.extras.length > 0) {
                console.log(`   Extras: ${record.extras.length} fields`);
            }
            
            console.log('');
        }

        // Show a detailed view of the first record
        if (records.length > 0) {
            console.log('━'.repeat(80));
            console.log('\n🔬 Detailed view of first record:\n');
            console.log(JSON.stringify(records[0], null, 2));
        }

    } catch (error) {
        console.error('❌ Error querying records:', error);
        if (error && typeof error === 'object' && 'response' in error) {
            console.error('\n📝 API Response:');
            console.error(JSON.stringify((error as any).response, null, 2));
        }
    }
}

// Run the query
queryRecords();
