# Kadi4Mat API Structure - Findings from Real Instance

## Connection Test Results

✅ **Connection successful!**
- Instance: `https://kadi4mat.postlithiumstorage.org`
- Authentication: PAT-based auth working
- User ID: 89
- Username: fscheiba (Frieder Scheiba)

## 🔍 Discovered API Response Structures

### User Object Structure (Actual)

The API returns a different structure than we modeled:

```json
{
  "_links": {
    "collections": "https://.../api/users/89/collections",
    "groups": "https://.../api/users/89/groups",
    "identities": "https://.../api/users/89/identities",
    "records": "https://.../api/users/89/records",
    "self": "https://.../api/users/89",
    "templates": "https://.../api/users/89/templates",
    "view": "https://.../users/89"
  },
  "created_at": "2020-11-23T15:31:42.526335+00:00",
  "displayname": "Frieder Scheiba",           // NOT "display_name"
  "id": 89,
  "identity": {
    "email": "frieder.scheiba@kit.edu",
    "email_confirmed": true,
    "type": "ldap",
    "username": "fscheiba"                     // Username is nested!
  },
  "orcid": null,
  "state": "active"
}
```

### Records List Structure (Actual)

```json
{
  "_actions": {
    "new_record": "https://.../api/records"
  },
  "_pagination": {
    "_links": {
      "next": "https://.../api/records?page=2...",
      "self": "https://.../api/records?page=1..."
    }
    // Pagination info likely here
  }
  // Records likely in a "results" or "_embedded" field
}
```

## ❌ Type Definition Issues Found

### 1. User Interface

**Current (incorrect):**
```typescript
interface User {
  id: number;
  username: string;        // ❌ Not at top level
  display_name?: string;   // ❌ Wrong field name
  email?: string;          // ❌ Not at top level
  // ...
}
```

**Should be:**
```typescript
interface User {
  id: number;
  displayname: string;     // ✓ Correct field name
  created_at: string;
  state: string;
  orcid: string | null;
  identity: {
    username: string;      // ✓ Nested
    email: string;         // ✓ Nested
    email_confirmed: boolean;
    type: string;
  };
  _links: {
    self: string;
    view: string;
    collections: string;
    groups: string;
    identities: string;
    records: string;
    templates: string;
  };
}
```

### 2. Pagination Structure

The API uses `_pagination` with `_links` nested inside, not a flat structure.

**Current (likely incorrect):**
```typescript
interface PaginatedResponse<T> {
  results: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}
```

**Likely should be:**
```typescript
interface PaginatedResponse<T> {
  _pagination: {
    total?: number;
    page?: number;
    per_page?: number;
    total_pages?: number;
    _links: {
      self: string;
      next?: string;
      prev?: string;
      first?: string;
      last?: string;
    };
  };
  _actions?: Record<string, string>;
  results?: T[];  // Or possibly _embedded?
  // May also have items directly at top level
}
```

## 🎯 Next Steps Required

###  1. Fix Type Definitions

Update `src/types/common.ts`:
- Fix `User` interface to match actual API response
- Fix `PaginatedResponse` to use `_pagination` structure
- Add `_links` and `_actions` types

### 2. Fix HTTP Response Handling

Update `src/utils/http.ts` or client methods to:
- Extract data from the correct response structure
- Handle `_pagination` instead of flat pagination
- Access `identity.username` instead of `username`
- Use `displayname` instead of `display_name`

### 3. Test with Real Data

Need to see complete responses for:
- `GET /api/records` - List records response
- `GET /api/records/{id}` - Single record response
- `GET /api/collections` - List collections response
- `GET /api/collections/{id}` - Single collection response

### 4. Find Test Records

User created:
- Record: `@test-record-dummy-sample`
- Collection: `@dummy-collection`

Need to retrieve these to understand:
- Record structure with extras/metadata
- Collection structure with linked records
- How Obsidian notes should map to Kadi4Mat records

## 🔧 Immediate Actions

1. **Create API structure explorer script** - Retrieve and display full responses
2. **Update type definitions** - Match real API structure
3. **Fix KadiClient methods** - Extract data correctly
4. **Re-test all operations** - Verify CRUD works with real instance

## 📝 Questions to Answer

1. Where are the actual records in the list response? (`results` or `_embedded`?)
2. What fields are in a full record object?
3. How does the extras/metadata structure work?
4. What's the structure of collection responses?
5. How do we link records to collections?

---

**Status**: Connection works, but type definitions need major updates to match actual API.
