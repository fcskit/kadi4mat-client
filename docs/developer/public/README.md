---
layout: default
title: Developer Documentation
---

# Developer Documentation

Welcome to the kadi4mat-client developer documentation.

## Quick Links

- **[Project Roadmap](ROADMAP.md)** - Current status, planned features, and version history
- **[Known Issues](KNOWN-ISSUES.md)** - Bugs, limitations, and areas for improvement
- **[API Reference](../../api/)** - Complete API documentation
- **[Examples](../../examples/)** - Code examples and recipes
- **[GitHub Repository](https://github.com/fcskit/kadi4mat-client)** - Source code

## Project Overview

The kadi4mat-client is a TypeScript library providing type-safe access to the Kadi4Mat REST API. It includes:

- Full API coverage (records, collections, templates, files, search)
- Metadata conversion utilities
- License management (80+ SPDX licenses)
- Error handling with custom error types
- Dual build output (ESM + CommonJS)

## Architecture

### Project Structure

```
kadi4mat-client/
├── src/
│   ├── client/           # Main KadiClient class
│   ├── api/              # API endpoint implementations
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Utilities (errors, config, extras conversion)
│   └── data/             # Static data (licenses)
├── examples/             # Usage examples
├── tests/                # Unit tests
├── dist/                 # Build output (ESM + CJS)
└── docs/                 # Documentation
```

### Key Components

**KadiClient** (`src/client/KadiClient.ts`)
- Main entry point for API interactions
- Handles authentication and request management
- Delegates to specialized API modules

**Extras Conversion** (`src/utils/extras.ts`)
- `jsonToExtras()` - Convert JavaScript objects to Kadi4Mat extras format
- `extrasToJson()` - Convert extras back to JavaScript objects
- Handles nested objects, arrays, units, and type detection

**License Management** (`src/data/licenses.ts`)
- Complete list of 80+ supported licenses
- Search and validation functions
- Common license subset for quick access

## Development Setup

### Prerequisites

- Node.js 16+ and npm
- TypeScript 4.9+
- Git

### Installation

```bash
# Clone repository
git clone https://github.com/fcskit/kadi4mat-client.git
cd kadi4mat-client

# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test
```

### Build System

The project uses esbuild for fast builds:

- `npm run build` - Full build (ESM + CJS + types)
- `npm run build:esm` - ESM build only
- `npm run build:cjs` - CommonJS build only
- `npm run build:types` - TypeScript declarations only

### Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- extras.test.ts
```

### Code Examples

Create examples in the `examples/` directory:

```bash
# Run an example
npx tsx examples/basic-usage.ts

# Create a new example
cp examples/basic-usage.ts examples/my-example.ts
```

## Contributing

### Development Workflow

1. **Fork and clone** the repository
2. **Create a branch** for your feature: `git checkout -b feature/my-feature`
3. **Make changes** with proper TypeScript types
4. **Add tests** for new functionality
5. **Run linting**: `npm run lint`
6. **Build**: `npm run build`
7. **Commit** with descriptive messages
8. **Push** and create a pull request

### Coding Standards

- Use TypeScript strict mode
- Document public APIs with JSDoc comments
- Write tests for new features
- Follow existing code style (enforced by ESLint/Prettier)
- Keep functions small and focused

### Adding New Features

**Example: Adding a new API endpoint**

1. Add types in `src/types/`
2. Implement in `src/api/`
3. Add method to `KadiClient`
4. Write tests in `tests/`
5. Add example in `examples/`
6. Update documentation

## API Design Principles

### Type Safety
All API responses are properly typed. Never use `any` unless absolutely necessary.

### Error Handling
Use custom `KadiError` class for API errors:

```typescript
try {
  await client.createRecord(params);
} catch (error) {
  if (error instanceof KadiError) {
    // Handle API error
  }
}
```

### Async/Await
All API calls return Promises. Use async/await for cleaner code.

### Options Parameters
Use TypeScript interfaces for options parameters to allow future extensibility.

## Release Process

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Build: `npm run build`
4. Test: `npm test`
5. Commit: `git commit -am "Release v1.0.0"`
6. Tag: `git tag v1.0.0`
7. Push: `git push && git push --tags`
8. Publish: `npm publish`

## Resources

- **[Kadi4Mat API Documentation](https://kadi.iam.kit.edu/api/docs/)** - Official API docs
- **[TypeScript Handbook](https://www.typescriptlang.org/docs/)** - TypeScript reference
- **[GitHub Issues](https://github.com/fcskit/kadi4mat-client/issues)** - Bug reports and feature requests

## Contact

- **Issues:** [GitHub Issues](https://github.com/fcskit/kadi4mat-client/issues)
- **Discussions:** [GitHub Discussions](https://github.com/fcskit/kadi4mat-client/discussions)
