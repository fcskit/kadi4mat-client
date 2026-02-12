# Kadi4Mat TypeScript Client - Known Issues

This document tracks known bugs, limitations, and areas for improvement in the kadi4mat-client library.

---

## 🐛 Active Bugs

**None currently reported.**

---

## ⚠️ Limitations

### Testing
- **No automated tests yet** (Planned for v0.2.0)
  - Library is manually tested but lacks comprehensive test suite
  - Integration tests needed
  - **Workaround:** Manual testing with test scripts
  - **Planned Fix:** v0.2.0 - Add Jest unit and integration tests

### Documentation
- **API reference incomplete**
  - Missing detailed JSDoc comments for some methods
  - No auto-generated API docs yet
  - **Workaround:** Read TypeScript types and source code
  - **Planned Fix:** v0.2.0 - Complete JSDoc comments and generate TypeDoc reference

### Error Handling
- **Generic error messages in some cases**
  - Some errors don't provide enough context
  - Stack traces could be more helpful
  - **Workaround:** Enable debug logging (when implemented)
  - **Planned Fix:** v0.3.0 - Improve error context and messages

---

## 🚧 Technical Debt

### Build System
- **Single build configuration**
  - No separate dev/prod builds yet
  - No tree-shaking optimization
  - **Impact:** Slightly larger bundle size
  - **Planned Fix:** v0.3.0 - Optimize build pipeline

### Browser Compatibility
- **Limited browser testing**
  - Primarily tested in Node.js environment
  - Browser usage is supported but less tested
  - **Impact:** Potential issues in browser contexts
  - **Planned Fix:** v0.2.0 - Add browser-specific tests

---

## 📌 Design Considerations

### API Design
- **Metadata conversion is one-way** (Obsidian → Kadi4Mat)
  - No reverse conversion from Kadi4Mat → Obsidian format
  - **Impact:** Cannot easily sync changes back to Obsidian
  - **Consideration:** May add in future version if needed

### License Management
- **Static license list**
  - License list is hardcoded from Kadi4Mat documentation
  - No runtime validation against Kadi4Mat server
  - **Impact:** If Kadi4Mat adds new licenses, library update required
  - **Consideration:** Could add dynamic license fetching in future

---

## 🔍 Areas for Investigation

### Performance
- **Large file uploads**
  - Not optimized for very large files (>100MB)
  - No progress tracking yet
  - **Investigation Needed:** Chunked upload implementation

### Type Safety
- **Some `any` types remain**
  - A few places use `any` for complex nested structures
  - Could be improved with more specific types
  - **Investigation Needed:** Review and strengthen type definitions

---

## ✅ Recently Fixed

**None yet** (this is the initial release).

---

## 📋 Reporting Issues

If you encounter a bug or limitation not listed here:

1. **Check if it's already known** by reviewing this document
2. **Search existing GitHub issues** to avoid duplicates
3. **Create a new issue** with:
   - Clear description of the problem
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (Node.js version, browser, OS)
   - Code snippet if possible

---

## 🔄 Issue Lifecycle

**Reported** → **Confirmed** → **Prioritized** → **Fixed** → **Released**

We track issues using:
- This document for known limitations and design considerations
- GitHub Issues for user-reported bugs
- ROADMAP.md for planned features and fixes

---

**Last Updated:** February 2025
