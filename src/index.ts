/**
 * Kadi4Mat TypeScript Client Library
 *
 * A TypeScript client for the Kadi4Mat REST API.
 * Provides type-safe access to Kadi4Mat resources including records,
 * collections, templates, files, and metadata.
 *
 * @packageDocumentation
 */

export { KadiClient } from './client/KadiClient';
export * from './types/index';
export * from './utils/errors';
export { loadConfig, loadConfigFromEnv, type Config } from './utils/config';
export { jsonToExtras, extrasToJson, type ExtrasOptions } from './utils/extras';
export {
	KADI_LICENSES,
	getCommonLicenses,
	searchLicenses,
	getLicenseById,
	isValidLicense,
	type LicenseInfo,
} from './data/licenses';
