# Changelog

## 2025-12-02 - Fixed Hybrid Search Implementation

### Issues Found and Resolved

1. **Full-text Search Compatibility Issue**
   - **Problem**: TiDB Cloud Serverless does not support `MATCH() AGAINST()` full-text search syntax
   - **Error**: `UnknownType: *ast.MatchAgainst`
   - **Solution**: Replaced full-text search with LIKE-based keyword matching
   - **Impact**: Hybrid search now uses keyword matching (60% semantic + 40% keyword-based scoring)

2. **JSON Parsing Error**
   - **Problem**: Attempting to `JSON.parse()` data that was already parsed by mysql2 driver
   - **Error**: `Unexpected token` errors when parsing embeddings and tags
   - **Solution**: Check if data is already an array before parsing
   - **Files Modified**:
     - `src/app/api/search/hybrid/route.ts`
     - `src/app/api/search/vector/route.ts`

3. **Database Duplicates**
   - **Problem**: Migration was run multiple times, creating duplicate records
   - **Solution**: Cleaned up duplicate products (IDs 30001-30010) and documents (IDs 30001-30008)
   - **Result**: Database now has correct counts (10 products, 8 documents)

4. **Migration Schema Update**
   - **File**: `migrations/001_initial_schema.sql`
   - **Change**: Removed `FULLTEXT INDEX idx_content_fulltext (content)` from documents table
   - **Reason**: Full-text indexes not supported in TiDB Cloud Serverless

5. **Documentation Updates**
   - Updated README.md to reflect keyword-based search instead of full-text search
   - Updated component description in `src/components/features/hybrid-search.tsx`
   - Added notes about TiDB Cloud Serverless limitations

### Implementation Details

**Keyword Search Logic** (in `src/app/api/search/hybrid/route.ts`):
- Splits query into keywords (minimum 3 characters)
- Builds LIKE conditions for each keyword
- Searches in both title and content columns using case-insensitive matching
- Combines with vector similarity for hybrid scoring

**JSON Column Handling**:
```typescript
// Before (causing errors)
embedding = JSON.parse(doc.embedding);

// After (working correctly)
embedding = Array.isArray(doc.embedding) ? doc.embedding : JSON.parse(doc.embedding);
```

### Testing Results

All API endpoints now working correctly:

1. **Vector Search**: ✅ Returns semantic product recommendations
2. **Hybrid Search**: ✅ Combines keyword + semantic search
3. **Natural Language Query**: ✅ Generates and executes SQL
4. **Real-time Analytics**: ✅ Returns HTAP analytics data

### Known Limitations

- Keyword search using LIKE is less performant than native full-text search for large datasets
- LIKE-based matching is case-insensitive but less sophisticated than full-text indexing
- Consider upgrading to TiDB Dedicated cluster for full-text search support if needed
