/**
 * List existing records to see actual field formats
 * Run: npx tsx examples/list-records.ts
 */

import { KadiClient } from '../src';
import { loadConfig } from '../src/utils/config';

async function main() {
  const config = loadConfig();
  const client = new KadiClient(config);

  console.log('🔍 Listing existing records...\n');

  // List records
  const response = await client.listRecords({ page: 1, per_page: 10 });
  
  console.log(`📊 Found ${response._pagination.total_items} total records\n`);
  console.log(`Showing first ${response.items.length} records:\n`);

  for (const record of response.items) {
    console.log('━'.repeat(80));
    console.log(`\n📄 ${record.title || 'Untitled'} (ID: ${record.id})`);
    console.log(`   Identifier: ${record.identifier}`);
    console.log(`   State: ${record.state}`);
    console.log(`   License: ${record.license || 'None'}`);
    console.log(`   Tags: ${record.tags?.join(', ') || 'None'}`);
    console.log(`   Extras: ${record.extras?.length || 0} fields`);
    console.log(`   Created: ${record.created_at}`);
    console.log(`   Modified: ${record.last_modified}`);
    console.log();
  }

  // Show detailed JSON of first record
  if (response.items.length > 0) {
    console.log('━'.repeat(80));
    console.log('\n🔬 Detailed JSON of first record:\n');
    console.log(JSON.stringify(response.items[0], null, 2));
  }
}

main().catch(console.error);
