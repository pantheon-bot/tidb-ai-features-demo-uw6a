/**
 * Hybrid Search API - Combines full-text and vector search
 * Demonstrates TiDB's ability to perform both traditional and semantic search
 */

import { NextRequest, NextResponse } from 'next/server';
import { createPool } from 'mysql2/promise';
import { generateEmbedding, cosineSimilarity } from '@/lib/openai';

export async function POST(request: NextRequest) {
  const pool = createPool({
    uri: process.env.DATABASE_URL!,
    ssl: {
      minVersion: 'TLSv1.2',
    },
  });

  try {
    const { query, limit = 5 } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      );
    }

    // Step 1: Keyword search on documents (using LIKE since full-text search is not available in TiDB Cloud Serverless)
    // Split query into keywords and search in title and content
    const keywords = query.toLowerCase().split(' ').filter(k => k.length > 2);

    let fullTextResults: any[] = [];
    if (keywords.length > 0) {
      // Build LIKE conditions for each keyword
      const likeConditions = keywords
        .map(() => '(LOWER(title) LIKE ? OR LOWER(content) LIKE ?)')
        .join(' OR ');
      const likeParams = keywords.flatMap(k => [`%${k}%`, `%${k}%`]);

      const [results] = await pool.query<any[]>(
        `SELECT * FROM documents WHERE ${likeConditions}`,
        likeParams
      );
      fullTextResults = results;
    }

    // Step 2: Generate embedding for semantic search
    const queryEmbedding = await generateEmbedding(query);

    // Get all documents
    const [allDocuments] = await pool.query<any[]>('SELECT * FROM documents');

    // Calculate semantic similarity for all documents
    const semanticResults = await Promise.all(
      allDocuments.map(async (doc: any) => {
        // Generate or retrieve embedding
        let embedding: number[];
        if (doc.embedding) {
          // mysql2 automatically parses JSON columns, so embedding is already an array
          embedding = Array.isArray(doc.embedding) ? doc.embedding : JSON.parse(doc.embedding);
        } else {
          // Generate embedding on-the-fly
          const text = `${doc.title} ${doc.content}`;
          embedding = await generateEmbedding(text);

          // Store for future use
          await pool.query(
            'UPDATE documents SET embedding = ? WHERE id = ?',
            [JSON.stringify(embedding), doc.id]
          );
        }

        const similarity = cosineSimilarity(queryEmbedding, embedding);
        return { ...doc, semantic_score: similarity };
      })
    );

    // Step 3: Combine results with hybrid scoring
    const hybridResults = allDocuments.map((doc: any) => {
      // Full-text score (1 if found in full-text results, 0 otherwise)
      const fullTextScore = fullTextResults.some((ftDoc: any) => ftDoc.id === doc.id)
        ? 1.0
        : 0.0;

      // Semantic score
      const semanticDoc = semanticResults.find((sDoc: any) => sDoc.id === doc.id);
      const semanticScore = semanticDoc?.semantic_score || 0;

      // Hybrid score: weighted combination (60% semantic, 40% full-text)
      const hybridScore = semanticScore * 0.6 + fullTextScore * 0.4;

      // mysql2 automatically parses JSON columns
      const parsedTags = Array.isArray(doc.tags) ? doc.tags : [];

      return {
        id: doc.id,
        title: doc.title,
        content: doc.content,
        doc_type: doc.doc_type,
        tags: parsedTags,
        scores: {
          hybrid: hybridScore,
          semantic: semanticScore,
          fullText: fullTextScore,
        },
      };
    });

    // Sort by hybrid score and take top results
    const topResults = hybridResults
      .sort((a, b) => b.scores.hybrid - a.scores.hybrid)
      .slice(0, limit);

    return NextResponse.json({
      success: true,
      query,
      results: topResults,
      searchInfo: {
        fullTextMatches: fullTextResults.length,
        totalDocuments: allDocuments.length,
        algorithm: 'Hybrid (60% semantic + 40% full-text)',
      },
    });
  } catch (error: any) {
    console.error('Hybrid search error:', error);
    return NextResponse.json(
      {
        error: 'Hybrid search failed',
        details: error.message,
      },
      { status: 500 }
    );
  } finally {
    await pool.end();
  }
}
