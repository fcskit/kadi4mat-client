/**
 * Configuration helper for loading credentials from environment
 */

import * as fs from 'fs';
import * as path from 'path';

export interface Config {
  host: string;
  pat: string;
  timeout?: number;
  verify?: boolean;
}

/**
 * Load configuration from .env file
 * .env file should be in the project root and contain:
 * KADI_HOST=https://your-kadi-instance.org
 * KADI_PAT=your_personal_access_token
 * KADI_TIMEOUT=60000 (optional)
 * KADI_VERIFY_SSL=true (optional)
 */
export function loadConfig(): Config {
  const envPath = path.join(__dirname, '../../.env');
  
  if (!fs.existsSync(envPath)) {
    throw new Error(
      '.env file not found. Copy .env.example to .env and fill in your credentials.'
    );
  }

  const envContent = fs.readFileSync(envPath, 'utf-8');
  const config: Partial<Config> = {};

  // Parse .env file
  envContent.split('\n').forEach(line => {
    line = line.trim();
    
    // Skip comments and empty lines
    if (line.startsWith('#') || !line) return;
    
    const [key, ...valueParts] = line.split('=');
    const value = valueParts.join('=').trim();
    
    if (key === 'KADI_HOST') {
      config.host = value;
    } else if (key === 'KADI_PAT') {
      config.pat = value;
    } else if (key === 'KADI_TIMEOUT') {
      config.timeout = parseInt(value);
    } else if (key === 'KADI_VERIFY_SSL') {
      config.verify = value.toLowerCase() === 'true';
    }
  });

  // Validate required fields
  if (!config.host) {
    throw new Error('KADI_HOST is required in .env file');
  }
  if (!config.pat) {
    throw new Error('KADI_PAT is required in .env file');
  }
  if (config.pat === 'your_token_here' || config.pat === 'your_personal_access_token_here') {
    throw new Error('Please replace KADI_PAT with your actual token in .env file');
  }

  return config as Config;
}

/**
 * Load configuration from environment variables (for CI/CD)
 */
export function loadConfigFromEnv(): Config {
  const host = process.env.KADI_HOST;
  const pat = process.env.KADI_PAT;
  
  if (!host || !pat) {
    throw new Error('KADI_HOST and KADI_PAT environment variables are required');
  }

  return {
    host,
    pat,
    timeout: process.env.KADI_TIMEOUT ? parseInt(process.env.KADI_TIMEOUT) : undefined,
    verify: process.env.KADI_VERIFY_SSL ? process.env.KADI_VERIFY_SSL === 'true' : undefined
  };
}
