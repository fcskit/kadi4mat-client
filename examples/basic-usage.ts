/**
 * Basic usage examples for kadi4mat-client
 * 
 * To run this example:
 * 1. Copy .env.example to .env
 * 2. Fill in your KADI_HOST and KADI_PAT
 * 3. Run: npx ts-node examples/basic-usage.ts
 */

import { KadiClient } from '../src';
import { loadConfig } from '../src/utils/config';

async function main() {
  // Load configuration from .env file
  const config = loadConfig();
  
  // Create a client instance
  const client = new KadiClient(config);

  console.log('=== Basic Usage Examples ===\n');

  // 1. Get current user information
  console.log('1. Getting current user...');
  const user = await client.getCurrentUser();
  console.log(`   Logged in as: ${user.displayname} (${user.identity.username})`);
  console.log(`   Email: ${user.identity.email}`);
  console.log();

  // 2. Create a new record
  console.log('2. Creating a new record...');
  const record = await client.createRecord({
    title: 'Example Experiment Record',
    description: 'This is a test record created via the TypeScript client',
    state: 'draft',
    visibility: 'private',
    extras: [
      { key: 'temperature', type: 'float', value: 25, unit: '°C' },
      { key: 'pressure', type: 'float', value: 1.013, unit: 'bar' },
      { key: 'experimenter', type: 'str', value: user.identity.username },
    ],
  });
  console.log(`   Created record: ${record.identifier} (ID: ${record.id})`);
  console.log(`   Title: ${record.title}`);
  console.log();

  // 3. Update the record
  console.log('3. Updating the record...');
  const updated = await client.updateRecord(record.id, {
    description: 'Updated description with more details',
    extras: [
      { key: 'temperature', type: 'float', value: 26, unit: '°C' },
      { key: 'pressure', type: 'float', value: 1.013, unit: 'bar' },
      { key: 'experimenter', type: 'str', value: user.identity.username },
      { key: 'updated_at', type: 'str', value: new Date().toISOString() },
    ],
  });
  console.log(`   Updated record metadata (${updated.extras?.length || 0} extras)`);
  console.log();

  // 4. Get the record
  console.log('4. Retrieving the record...');
  const retrieved = await client.getRecord(record.id);
  console.log(`   Retrieved: ${retrieved.title}`);
  console.log(`   State: ${retrieved.state}`);
  console.log();

  // 5. List all records (paginated)
  console.log('5. Listing records (first page)...');
  const recordsList = await client.listRecords({ page: 1, per_page: 5 });
  console.log(`   Found ${recordsList._pagination.total_items} total records`);
  console.log(`   Showing ${recordsList.items.length} records on page ${recordsList._pagination.page}`);
  recordsList.items.forEach((r) => {
    console.log(`   - ${r.identifier}: ${r.title || 'Untitled'}`);
  });
  console.log();

  // 6. Create a collection
  console.log('6. Creating a collection...');
  const collection = await client.createCollection({
    title: 'Example Collection',
    description: 'A collection for testing',
    visibility: 'private',
    records: [record.id],
  });
  console.log(`   Created collection: ${collection.identifier} (ID: ${collection.id})`);
  console.log();

  // 7. Add more records to the collection
  console.log('7. Adding records to collection...');
  // Get some other records to add
  if (recordsList.items.length > 1) {
    const additionalRecords = recordsList.items
      .filter((r) => r.id !== record.id)
      .slice(0, 2)
      .map((r) => r.id);
    
    if (additionalRecords.length > 0) {
      await client.addRecordsToCollection(collection.id, additionalRecords);
      console.log(`   Added ${additionalRecords.length} records to collection`);
    }
  }
  console.log();

  // 8. Search for resources
  console.log('8. Searching for records with "example"...');
  const searchResults = await client.search({
    query: 'example',
    type: 'record',
    page: 1,
    per_page: 5,
  });
  console.log(`   Found ${searchResults._pagination.total_items} matching records`);
  searchResults.items.forEach((result) => {
    console.log(`   - ${result.identifier}: ${result.title}`);
  });
  console.log();

  // 9. List collections
  console.log('9. Listing collections...');
  const collections = await client.listCollections({ page: 1, per_page: 5 });
  console.log(`   Found ${collections._pagination.total_items} total collections`);
  collections.items.forEach((c) => {
    console.log(`   - ${c.identifier}: ${c.title || 'Untitled'}`);
  });
  console.log();

  // 10. Clean up (optional - uncomment to delete test data)
  console.log('10. Cleaning up...');
  console.log('   (Skipping deletion - set deleteTestData=true to enable)');
  const deleteTestData = false;
  
  if (deleteTestData) {
    await client.deleteCollection(collection.id);
    console.log(`   Deleted collection ${collection.id}`);
    
    await client.deleteRecord(record.id);
    console.log(`   Deleted record ${record.id}`);
  } else {
    console.log('   To clean up manually:');
    console.log(`   - Delete collection: ${collection.id}`);
    console.log(`   - Delete record: ${record.id}`);
  }
  console.log();

  console.log('=== Examples completed successfully ===');
}

// Run the examples
main().catch((error) => {
  console.error('Error running examples:', error);
  process.exit(1);
});
