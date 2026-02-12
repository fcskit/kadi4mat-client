/**
 * File operations examples
 * 
 * To run this example:
 * 1. Copy .env.example to .env
 * 2. Fill in your KADI_HOST and KADI_PAT
 * 3. Run: npx ts-node examples/file-operations.ts
 */

import { KadiClient } from '../src';
import { loadConfig } from '../src/utils/config';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  // Load configuration from .env file
  const config = loadConfig();
  
  const client = new KadiClient(config);

  console.log('=== File Operations Examples ===\n');

  // Create a test record
  console.log('1. Creating a test record...');
  const record = await client.createRecord({
    title: 'File Operations Test Record',
    description: 'Testing file upload and download',
    state: 'draft',
  });
  console.log(`   Created record: ${record.identifier}\n`);

  // Example 1: Upload a text file
  console.log('2. Uploading a text file...');
  const textContent = 'This is a test file created by kadi4mat-client\nLine 2\nLine 3';
  const textBlob = new Blob([textContent], { type: 'text/plain' });
  
  const textFile = await client.uploadRecordFile(record.id, {
    file: textBlob,
    fileName: 'test.txt',
    description: 'A simple text file',
  });
  console.log(`   Uploaded: ${textFile.name} (${textFile.size} bytes)`);
  console.log();

  // Example 2: Upload a JSON file
  console.log('3. Uploading a JSON file...');
  const jsonData = {
    experiment: 'Test',
    data: [1, 2, 3, 4, 5],
    metadata: {
      temperature: 25,
      pressure: 1.013,
    },
  };
  const jsonBlob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
  
  const jsonFile = await client.uploadRecordFile(record.id, {
    file: jsonBlob,
    fileName: 'data.json',
    description: 'Experimental data in JSON format',
  });
  console.log(`   Uploaded: ${jsonFile.name} (${jsonFile.size} bytes)`);
  console.log();

  // Example 3: Upload a CSV file
  console.log('4. Uploading a CSV file...');
  const csvContent = 'time,temperature,pressure\n0,25.0,1.013\n1,25.5,1.012\n2,26.0,1.011';
  const csvBlob = new Blob([csvContent], { type: 'text/csv' });
  
  const csvFile = await client.uploadRecordFile(record.id, {
    file: csvBlob,
    fileName: 'measurements.csv',
    description: 'Time series measurements',
  });
  console.log(`   Uploaded: ${csvFile.name} (${csvFile.size} bytes)`);
  console.log();

  // Example 4: Upload from Uint8Array (binary data)
  console.log('5. Uploading binary data...');
  const binaryData = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]); // PNG magic number
  
  const binaryFile = await client.uploadRecordFile(record.id, {
    file: binaryData,
    fileName: 'binary.dat',
    description: 'Binary data example',
  });
  console.log(`   Uploaded: ${binaryFile.name} (${binaryFile.size} bytes)`);
  console.log();

  // Example 5: List all files in the record
  console.log('6. Listing all files in the record...');
  const files = await client.getRecordFiles(record.id);
  console.log(`   Found ${files.length} files:`);
  files.forEach((file) => {
    console.log(`   - ${file.name} (${file.size} bytes) - ${file.description || 'No description'}`);
  });
  console.log();

  // Example 6: Download a file
  console.log('7. Downloading the JSON file...');
  const downloadedBlob = await client.downloadRecordFile(record.id, jsonFile.id);
  const downloadedText = await downloadedBlob.text();
  const downloadedData = JSON.parse(downloadedText);
  console.log('   Downloaded and parsed JSON:');
  console.log('   Experiment:', downloadedData.experiment);
  console.log('   Data points:', downloadedData.data.length);
  console.log();

  // Example 7: Overwrite a file (force=true)
  console.log('8. Overwriting the text file...');
  const newTextContent = 'This file has been updated!\nNew content here.';
  const newTextBlob = new Blob([newTextContent], { type: 'text/plain' });
  
  const updatedFile = await client.uploadRecordFile(record.id, {
    file: newTextBlob,
    fileName: 'test.txt', // Same filename
    description: 'Updated text file',
    force: true, // Overwrite existing file
  });
  console.log(`   Updated: ${updatedFile.name}`);
  console.log();

  // Example 8: Delete a file
  console.log('9. Deleting the binary file...');
  await client.deleteRecordFile(record.id, binaryFile.id);
  console.log('   Deleted successfully');
  console.log();

  // Example 9: Upload from Node.js file system (if running in Node.js)
  if (typeof process !== 'undefined' && process.versions && process.versions.node) {
    console.log('10. Uploading from file system...');
    
    // Create a temporary file
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const tempFilePath = path.join(tempDir, 'temp-upload.txt');
    fs.writeFileSync(tempFilePath, 'This file was uploaded from the file system');
    
    // Read and upload
    const fileBuffer = fs.readFileSync(tempFilePath);
    const fsFile = await client.uploadRecordFile(record.id, {
      file: new Uint8Array(fileBuffer),
      fileName: 'from-filesystem.txt',
      description: 'Uploaded from Node.js file system',
    });
    console.log(`   Uploaded: ${fsFile.name} (${fsFile.size} bytes)`);
    
    // Clean up temp file
    fs.unlinkSync(tempFilePath);
    console.log();
  }

  // Final file count
  console.log('11. Final file count...');
  const finalFiles = await client.getRecordFiles(record.id);
  console.log(`   Record now has ${finalFiles.length} files`);
  console.log();

  // Clean up
  console.log('12. Cleaning up...');
  console.log('   (Skipping deletion - set deleteTestData=true to enable)');
  const deleteTestData = false;
  
  if (deleteTestData) {
    // Delete all files
    for (const file of finalFiles) {
      await client.deleteRecordFile(record.id, file.id);
    }
    // Delete the record
    await client.deleteRecord(record.id);
    console.log('   Deleted test record and all files');
  } else {
    console.log(`   To clean up manually, delete record: ${record.id}`);
  }
  console.log();

  console.log('=== File operations completed successfully ===');
}

main().catch((error) => {
  console.error('Error running file operations:', error);
  process.exit(1);
});
