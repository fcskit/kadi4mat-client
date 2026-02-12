# Kadi4Mat TypeScript Client - Copilot Instructions

This is a TypeScript library providing a REST API client for the Kadi4Mat scientific data repository platform.

## Project Structure and File Placement Guidelines

### Source Code Organization

- **`src/`** - All TypeScript source code
  - `src/client/` - Main KadiClient class
  - `src/api/` - API endpoint implementations (records, collections, templates, files, search)
  - `src/types/` - TypeScript type definitions and interfaces
  - `src/utils/` - Utility functions (errors, config, extras conversion)
  - `src/data/` - Static data (licenses list, constants)

### Testing

- **`tests/`** - All test files go here
  - Use descriptive names like `[feature].test.ts`
  - Include unit tests and integration tests
  - Test fixtures in `tests/fixtures/` if needed

### Examples

- **`examples/`** - Usage examples and demonstrations
  - Use `.ts` extension for TypeScript examples
  - Include working examples that can be run with `npx tsx`
  - Name files descriptively: `basic-usage.ts`, `file-upload.ts`, etc.

### Documentation

- **`docs/`** - All documentation files
  - `docs/user/` - User-facing documentation (installation, getting started, guides)
    - **Published on GitHub Pages** - Visible to all users
  - `docs/api/` - API reference documentation
    - **Published on GitHub Pages** - Visible to all users
  - `docs/examples/` - Code examples and recipes
    - **Published on GitHub Pages** - Visible to all users
  - `docs/developer/` - Developer documentation
    - `docs/developer/public/` - **PUBLIC DEVELOPER DOCS** (Published on GitHub Pages)
      - Contains: README.md, ROADMAP.md, KNOWN-ISSUES.md
      - Visible to users and contributors on documentation site
    - All other `docs/developer/` files are **INTERNAL ONLY**
      - Available in git repository for contributors
      - Hidden from GitHub Pages (excluded in `docs/_config.yml`)
  - `docs/_config.yml` - Jekyll configuration for GitHub Pages
  - `docs/_layouts/` - Jekyll templates (if needed)

### Developer Documentation Organization (CRITICAL)

The `docs/developer/` directory has a **two-tier organizational structure**:

#### Public Developer Documentation (Published on GitHub Pages)

**`docs/developer/public/`** - **PUBLICLY VISIBLE ON DOCUMENTATION SITE**
- `public/README.md` - Developer documentation index and contributing guide
- `public/ROADMAP.md` - Project roadmap and version planning
- `public/KNOWN-ISSUES.md` - Known bugs and limitations

**Purpose**: Information useful for users, potential contributors, and the community
**Visibility**: Published at https://fcskit.github.io/kadi4mat-client/developer/public/

#### Internal Developer Documentation (Hidden from GitHub Pages)

All other files in `docs/developer/` are **INTERNAL ONLY**:
- Available in the git repository for active contributors
- Hidden from GitHub Pages (excluded in `docs/_config.yml`)
- Visible to anyone who clones the repository

**When to create files in `docs/developer/` (internal only):**
- Implementation notes and decisions
- Bug fix documentation
- API exploration and findings
- Build system details
- Development process notes

### Build and Configuration

- **Root directory** - Build scripts and configuration files
  - `package.json`, `tsconfig.json`, `jest.config.js` - Core configuration
  - `esbuild.config.mjs` - Build script
  - `.eslintrc.json`, `.prettierrc` - Code quality tools
  - `.env.example` - Example environment configuration (never commit `.env`)

### Output

- **`dist/`** - Build output (NEVER commit to git)
  - `dist/esm/` - ES Module build
  - `dist/cjs/` - CommonJS build
  - `dist/types/` - TypeScript declarations

## File Creation Guidelines

### When creating new files:

1. **TypeScript source files** → Always place in appropriate `src/` subdirectory
2. **Test files** → Always place in `tests/` directory
3. **Examples** → Place in `examples/` directory
4. **User documentation** → Place in `docs/user/`
5. **API reference** → Place in `docs/api/`
6. **Developer notes** → Place in `docs/developer/` (internal only)
7. **Public developer docs** → Place in `docs/developer/public/`
8. **Configuration files** → Root directory only if they affect the entire project

### Naming Conventions

- Use kebab-case for files and directories
- TypeScript files use `.ts` extension
- Test files use `.test.ts` suffix (e.g., `extras.test.ts`)
- Example files descriptive names (e.g., `basic-usage.ts`, `file-upload.ts`)
- Documentation files use `.md` extension

## CRITICAL: Never Create Documentation in Root

**❌ NEVER DO THIS:**
```
kadi4mat-client/
├── API-STRUCTURE-FINDINGS.md  ❌ NO!
├── IMPLEMENTATION-NOTES.md     ❌ NO!
├── BUG-FIX-NOTES.md           ❌ NO!
```

**✅ ALWAYS DO THIS:**
```
kadi4mat-client/
├── README.md                   ✅ Only this in root
├── LICENSE                     ✅ License file
├── docs/
│   └── developer/
│       ├── API-STRUCTURE-FINDINGS.md     ✅ Internal doc
│       ├── IMPLEMENTATION-NOTES.md        ✅ Internal doc
│       ├── BUG-FIX-NOTES.md              ✅ Internal doc
│       └── public/
│           ├── README.md                  ✅ Public dev doc
│           └── ROADMAP.md                 ✅ Public roadmap
```

### Rules for New Documentation

**BEFORE creating ANY new .md file, ask yourself:**

1. **Is this user-facing documentation?**
   - YES → Goes in `docs/user/` or `docs/api/`
   - Will be visible on GitHub Pages

2. **Is this a code example?**
   - YES → Goes in `examples/` or `docs/examples/`
   - Examples in `examples/` are runnable, in `docs/examples/` are for docs site

3. **Is this for potential contributors (public)?**
   - YES → Goes in `docs/developer/public/`
   - Will be visible on GitHub Pages

4. **Is this internal implementation notes?**
   - YES → Goes in `docs/developer/` (not in public/)
   - Hidden from GitHub Pages, available in git repo

5. **Is it the main README?**
   - YES → Only `README.md` belongs in root
   - Update it, don't create new files

### Architecture Notes

This is a standalone TypeScript library that:
- Provides type-safe access to Kadi4Mat REST API
- Works in both Node.js and browser environments
- Has no runtime dependencies
- Exports dual format (ESM + CommonJS)
- Includes metadata conversion utilities
- Includes license management (80+ SPDX licenses)

### Development Workflow

- Use the build scripts in package.json for development
- `npm run build` - Full build (ESM + CJS + types)
- `npm run build:esm` - ESM build only
- `npm run build:cjs` - CommonJS build only
- `npm run build:types` - TypeScript declarations only
- `npm test` - Run tests
- The library follows modern TypeScript best practices
- All public APIs should have JSDoc comments
- Maintain backward compatibility when possible

## TODO System Workflow

### Primary Reference for Work Planning

**ALWAYS check `docs/developer/public/ROADMAP.md` before starting work.**

The roadmap is the single source of truth for:
- What needs to be done
- What's currently being worked on
- What's been completed
- Version planning

### When Starting a New Feature or Task

1. **Check the roadmap first**:
   ```bash
   # Check what's planned
   cat docs/developer/public/ROADMAP.md
   ```

2. **Review public/KNOWN-ISSUES.md** to understand current limitations

3. **If creating a new feature**, update ROADMAP.md with:
   - Feature name and description
   - Target version
   - Priority (High/Medium/Low)
   - Implementation status

### When Completing a Feature

**CRITICAL**: Update these files for EVERY finished feature:

1. **Update ROADMAP.md**:
   - Move feature to "Completed" section
   - Add completion date
   - Link to relevant commits or PRs
   - Update version information

2. **Update KNOWN-ISSUES.md** if applicable:
   - Remove issues that were fixed
   - Add any new limitations discovered

3. **Update user documentation**:
   - Add to `docs/user/` if user-facing
   - Update examples if API changed
   - Update README.md if major feature

4. **Commit with clear message**:
   ```bash
   git commit -m "Add [feature-name]
   
   - Implemented X, Y, Z
   - Updated ROADMAP.md
   - Added user documentation"
   ```

## Keeping Documentation Organized

### The Problem We're Avoiding

Previously, root directories accumulated many unsorted `.md` files. **We now use a structured `docs/` folder.**

### Rules for New Documentation

**Before creating any documentation file:**

1. **Is this for users?** → `docs/user/`
2. **Is this API reference?** → `docs/api/`
3. **Is this an example?** → `docs/examples/`
4. **Is this for contributors?** → `docs/developer/public/`
5. **Is this internal notes?** → `docs/developer/` (not in public/)

**If unsure where a doc goes:**
- Check existing files in `docs/` subdirectories
- Look at ROADMAP.md to see where similar topics are referenced
- Ask: "Should this be on GitHub Pages?" 
  - YES → `docs/user/`, `docs/api/`, or `docs/developer/public/`
  - NO → `docs/developer/`

## Important: Never place generated files in src/

- Build outputs go to `dist/`
- Test artifacts stay in `tests/`
- Example outputs (if any) stay in `examples/`
- Never commit `node_modules/`
- Never commit `.env` files (keep `.env.example`)
