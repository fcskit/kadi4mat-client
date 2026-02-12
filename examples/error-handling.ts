/**
 * Error handling examples
 * 
 * To run this example:
 * 1. Copy .env.example to .env
 * 2. Fill in your KADI_HOST and KADI_PAT
 * 3. Run: npx ts-node examples/error-handling.ts
 */

import {
  KadiClient,
  KadiError,
  KadiAuthError,
  KadiNotFoundError,
  KadiValidationError,
  KadiRateLimitError,
  KadiServerError,
  KadiNetworkError,
} from '../src';
import { loadConfig } from '../src/utils/config';

async function main() {
  console.log('=== Error Handling Examples ===\n');

  // Load configuration from .env file
  const config = loadConfig();

  // Example 1: Authentication Error
  console.log('1. Testing authentication error...');
  const badClient = new KadiClient({
    host: config.host,
    pat: 'invalid-token',
  });

  try {
    await badClient.getCurrentUser();
  } catch (error) {
    if (error instanceof KadiAuthError) {
      console.log('   ✓ Caught KadiAuthError:');
      console.log(`     Message: ${error.message}`);
      console.log(`     Status: ${error.statusCode}`);
    } else {
      console.log('   ✗ Unexpected error type:', error);
    }
  }
  console.log();

  // Example 2: Not Found Error
  console.log('2. Testing not found error...');
  const client = new KadiClient({
    host: 'https://kadi.iam.kit.edu',
    pat: process.env.KADI_PAT || 'your-personal-access-token',
  });

  try {
    await client.getRecord(999999999); // Non-existent ID
  } catch (error) {
    if (error instanceof KadiNotFoundError) {
      console.log('   ✓ Caught KadiNotFoundError:');
      console.log(`     Message: ${error.message}`);
      console.log(`     Status: ${error.statusCode}`);
    } else if (error instanceof KadiAuthError) {
      console.log('   ℹ Authentication error (check your PAT)');
    } else {
      console.log('   ✗ Unexpected error type:', error);
    }
  }
  console.log();

  // Example 3: Validation Error
  console.log('3. Testing validation error...');
  try {
    await client.createRecord({
      title: '', // Empty title should fail validation
      state: 'draft',
    });
  } catch (error) {
    if (error instanceof KadiValidationError) {
      console.log('   ✓ Caught KadiValidationError:');
      console.log(`     Message: ${error.message}`);
      console.log(`     Status: ${error.statusCode}`);
      console.log(`     Response:`, JSON.stringify(error.response, null, 2));
    } else {
      console.log('   ℹ No validation error (server may accept empty titles)');
    }
  }
  console.log();

  // Example 4: Network Error (timeout)
  console.log('4. Testing network timeout...');
  const timeoutClient = new KadiClient({
    host: 'https://kadi.iam.kit.edu',
    pat: process.env.KADI_PAT || 'your-personal-access-token',
    timeout: 1, // 1ms timeout - will definitely timeout
  });

  try {
    await timeoutClient.getCurrentUser();
  } catch (error) {
    if (error instanceof KadiNetworkError) {
      console.log('   ✓ Caught KadiNetworkError:');
      console.log(`     Message: ${error.message}`);
    } else {
      console.log('   ✗ Unexpected error type:', error);
    }
  }
  console.log();

  // Example 5: Generic Error Handling
  console.log('5. Generic error handling pattern...');
  try {
    // Try to get a record with invalid ID format
    await client.getRecord(-1);
  } catch (error) {
    // Handle all Kadi4Mat errors
    if (error instanceof KadiAuthError) {
      console.log('   Authentication failed - check your token');
    } else if (error instanceof KadiNotFoundError) {
      console.log('   ✓ Resource not found (expected)');
    } else if (error instanceof KadiValidationError) {
      console.log('   Validation failed:', error.message);
    } else if (error instanceof KadiRateLimitError) {
      console.log('   Rate limit exceeded - wait before retrying');
    } else if (error instanceof KadiServerError) {
      console.log('   Server error - try again later');
    } else if (error instanceof KadiNetworkError) {
      console.log('   Network error - check your connection');
    } else if (error instanceof KadiError) {
      console.log('   Kadi4Mat error:', error.message);
    } else {
      console.log('   Unknown error:', error);
    }
  }
  console.log();

  // Example 6: Retry Logic
  console.log('6. Implementing retry logic...');
  
  async function withRetry<T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: Error | undefined;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;
        
        // Don't retry auth errors or validation errors
        if (error instanceof KadiAuthError || error instanceof KadiValidationError) {
          throw error;
        }
        
        // Retry on network errors, rate limits, and server errors
        if (
          error instanceof KadiNetworkError ||
          error instanceof KadiRateLimitError ||
          error instanceof KadiServerError
        ) {
          if (attempt < maxRetries) {
            console.log(`   Attempt ${attempt} failed, retrying in ${delay}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
            continue;
          }
        }
        
        // Don't retry other errors
        throw error;
      }
    }
    
    throw lastError;
  }

  try {
    // This will succeed after potential retries
    const user = await withRetry(() => client.getCurrentUser(), 3, 500);
    console.log('   ✓ Successfully got user with retry logic:', user.username);
  } catch (error) {
    console.log('   Failed after retries:', error);
  }
  console.log();

  // Example 7: Graceful Degradation
  console.log('7. Graceful degradation pattern...');
  
  async function getRecordSafely(id: number) {
    try {
      return await client.getRecord(id);
    } catch (error) {
      if (error instanceof KadiNotFoundError) {
        console.log(`   Record ${id} not found, returning default`);
        return {
          id: id,
          identifier: 'unknown',
          title: 'Not Found',
          state: 'draft' as const,
          visibility: 'private' as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: 0,
        };
      }
      throw error; // Re-throw other errors
    }
  }

  const safeRecord = await getRecordSafely(999999999);
  console.log('   Got record (or default):', safeRecord.title);
  console.log();

  console.log('=== Error handling examples completed ===');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
