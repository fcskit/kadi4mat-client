/**
 * SPDX License identifiers supported by Kadi4Mat
 * Extracted from Kadi4Mat web interface
 */

export interface LicenseInfo {
  /** SPDX identifier (short form) */
  id: string;
  /** Full license name */
  name: string;
}

/**
 * Complete list of licenses supported by Kadi4Mat
 * Organized alphabetically by full name for easy browsing
 */
export const KADI_LICENSES: LicenseInfo[] = [
  { id: 'AAL', name: 'Attribution Assurance License' },
  { id: 'AFL-3.0', name: 'Academic Free License 3.0' },
  { id: 'AGPL-3.0', name: 'GNU Affero General Public License 3.0' },
  { id: 'APL-1.0', name: 'Adaptive Public License 1.0' },
  { id: 'APSL-2.0', name: 'Apple Public Source License 2.0' },
  { id: 'Apache-2.0', name: 'Apache Software License 2.0' },
  { id: 'Artistic-2.0', name: 'Artistic License 2.0' },
  { id: 'BSD-2-Clause', name: 'BSD 2-Clause "Simplified" License' },
  { id: 'BSD-3-Clause', name: 'BSD 3-Clause "New" or "Revised" License' },
  { id: 'BSL-1.0', name: 'Boost Software License 1.0' },
  { id: 'CC0-1.0', name: 'CC0 1.0 Universal (Public Domain)' },
  { id: 'CC-BY-4.0', name: 'Creative Commons Attribution 4.0' },
  { id: 'CC-BY-NC-4.0', name: 'Creative Commons Attribution-NonCommercial 4.0' },
  { id: 'CC-BY-NC-SA-4.0', name: 'Creative Commons Attribution-NonCommercial-ShareAlike 4.0' },
  { id: 'CC-BY-SA-4.0', name: 'Creative Commons Attribution-ShareAlike 4.0' },
  { id: 'CDDL-1.0', name: 'Common Development and Distribution License 1.0' },
  { id: 'CECILL-2.1', name: 'CeCILL License 2.1' },
  { id: 'CPAL-1.0', name: 'Common Public Attribution License 1.0' },
  { id: 'CPL-1.0', name: 'Common Public License 1.0' },
  { id: 'CATOSL-1.1', name: 'Computer Associates Trusted Open Source License 1.1' },
  { id: 'CUA-OPL-1.0', name: 'CUA Office Public License 1.0' },
  { id: 'ECL-2.0', name: 'Educational Community License 2.0' },
  { id: 'EFL-2.0', name: 'Eiffel Forum License 2.0' },
  { id: 'EPL-2.0', name: 'Eclipse Public License 2.0' },
  { id: 'EUDatagrid', name: 'EU DataGrid Software License' },
  { id: 'EUPL-1.2', name: 'European Union Public License 1.2' },
  { id: 'Entessa', name: 'Entessa Public License' },
  { id: 'FSFAP', name: 'FSF All Permissive License' },
  { id: 'Fair', name: 'Fair License' },
  { id: 'Frameworx-1.0', name: 'Frameworx Open License 1.0' },
  { id: 'AGPL-3.0', name: 'GNU Affero General Public License 3.0' },
  { id: 'GPL-2.0', name: 'GNU General Public License 2.0' },
  { id: 'GPL-3.0', name: 'GNU General Public License 3.0' },
  { id: 'LGPL-2.1', name: 'GNU Lesser General Public License 2.1' },
  { id: 'LGPL-3.0', name: 'GNU Lesser General Public License 3.0' },
  { id: 'HPND', name: 'Historical Permission Notice and Disclaimer' },
  { id: 'IPL-1.0', name: 'IBM Public License 1.0' },
  { id: 'IPA', name: 'IPA Font License' },
  { id: 'ISC', name: 'ISC License' },
  { id: 'Intel', name: 'Intel Open Source License' },
  { id: 'LPPL-1.3c', name: 'LaTeX Project Public License 1.3c' },
  { id: 'LiLiQ-P-1.1', name: 'Licence Libre du Québec – Permissive 1.1' },
  { id: 'LiLiQ-R-1.1', name: 'Licence Libre du Québec – Réciprocité 1.1' },
  { id: 'LiLiQ-Rplus-1.1', name: 'Licence Libre du Québec – Réciprocité forte 1.1' },
  { id: 'LPL-1.02', name: 'Lucent Public License 1.02' },
  { id: 'MIT', name: 'MIT License' },
  { id: 'MPL-2.0', name: 'Mozilla Public License 2.0' },
  { id: 'MS-PL', name: 'Microsoft Public License' },
  { id: 'MS-RL', name: 'Microsoft Reciprocal License' },
  { id: 'MirOS', name: 'MirOS License' },
  { id: 'Motosoto', name: 'Motosoto License' },
  { id: 'Multics', name: 'Multics License' },
  { id: 'NASA-1.3', name: 'NASA Open Source Agreement 1.3' },
  { id: 'NCSA', name: 'University of Illinois/NCSA Open Source License' },
  { id: 'NGPL', name: 'Nethack General Public License' },
  { id: 'NPOSL-3.0', name: 'Non-Profit Open Software License 3.0' },
  { id: 'NTP', name: 'NTP License' },
  { id: 'Naumen', name: 'Naumen Public License' },
  { id: 'Nokia', name: 'Nokia Open Source License' },
  { id: 'OCLC-2.0', name: 'OCLC Research Public License 2.0' },
  { id: 'ODbL-1.0', name: 'Open Data Commons Open Database License 1.0' },
  { id: 'OFL-1.1', name: 'SIL Open Font License 1.1' },
  { id: 'OGTSL', name: 'Open Group Test Suite License' },
  { id: 'OSL-3.0', name: 'Open Software License 3.0' },
  { id: 'PHP-3.0', name: 'PHP License 3.0' },
  { id: 'PostgreSQL', name: 'PostgreSQL License' },
  { id: 'Python-2.0', name: 'Python License 2.0' },
  { id: 'QPL-1.0', name: 'Q Public License 1.0' },
  { id: 'RPSL-1.0', name: 'RealNetworks Public Source License 1.0' },
  { id: 'RPL-1.5', name: 'Reciprocal Public License 1.5' },
  { id: 'RSCPL', name: 'Ricoh Source Code Public License' },
  { id: 'SimPL-2.0', name: 'Simple Public License 2.0' },
  { id: 'Sleepycat', name: 'Sleepycat License' },
  { id: 'SISSL', name: 'Sun Industry Standards Source License' },
  { id: 'SPL-1.0', name: 'Sun Public License 1.0' },
  { id: 'Watcom-1.0', name: 'Sybase Open Watcom Public License 1.0' },
  { id: 'UPL-1.0', name: 'Universal Permissive License 1.0' },
  { id: 'NCSA', name: 'University of Illinois/NCSA Open Source License' },
  { id: 'Unlicense', name: 'Unlicense' },
  { id: 'VSL-1.0', name: 'Vovida Software License 1.0' },
  { id: 'W3C', name: 'W3C Software Notice and License' },
  { id: 'Xnet', name: 'X.Net License' },
  { id: 'ZPL-2.0', name: 'Zope Public License 2.0' },
  { id: 'Zlib', name: 'zlib License' },
  { id: 'wxWindows', name: 'wxWindows Library License' },
];

/**
 * Get a subset of most commonly used licenses for quick selection
 */
export function getCommonLicenses(): LicenseInfo[] {
  const commonIds = [
    'AFL-3.0', 'Apache-2.0', 'BSD-3-Clause', 'CC0-1.0', 'CC-BY-4.0',
    'CC-BY-NC-4.0', 'CC-BY-NC-SA-4.0', 'CC-BY-SA-4.0', 'EPL-2.0',
    'GPL-3.0', 'LGPL-3.0', 'MIT', 'MPL-2.0'
  ];
  return KADI_LICENSES.filter(license => commonIds.includes(license.id));
}

/**
 * Search licenses by name or ID
 */
export function searchLicenses(query: string): LicenseInfo[] {
  const lowerQuery = query.toLowerCase();
  return KADI_LICENSES.filter(
    license =>
      license.name.toLowerCase().includes(lowerQuery) ||
      license.id.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get license info by SPDX ID
 */
export function getLicenseById(id: string): LicenseInfo | undefined {
  return KADI_LICENSES.find(license => license.id === id);
}

/**
 * Check if a license ID is valid
 */
export function isValidLicense(id: string): boolean {
  return KADI_LICENSES.some(license => license.id === id);
}
