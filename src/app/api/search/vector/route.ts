/**
 * Vector Search API - RAG-based product recommendations
 * Demonstrates TiDB's vector embedding capabilities for semantic search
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

    // Generate embedding for the search query
    const queryEmbedding = await generateEmbedding(query);

    // Get all products with embeddings
    const [products] = await pool.query<any[]>('SELECT * FROM products');

    // Calculate similarities and rank results
    const resultsWithSimilarity = await Promise.all(
      products.map(async (product: any) => {
        // If product doesn't have embedding, generate one
        let embedding: number[];
        if (product.embedding) {
          // mysql2 automatically parses JSON columns, so embedding is already an array
          embedding = Array.isArray(product.embedding) ? product.embedding : JSON.parse(product.embedding);
        } else {
          // Generate embedding on-the-fly for demo purposes
          const text = `${product.name} ${product.description} ${product.category}`;
          embedding = await generateEmbedding(text);

          // Store the embedding for future use
          await pool.query(
            'UPDATE products SET embedding = ? WHERE id = ?',
            [JSON.stringify(embedding), product.id]
          );
        }

        const similarity = cosineSimilarity(queryEmbedding, embedding);

        return {
          id: product.id,
          name: product.name,
          description: product.description,
          category: product.category,
          price: parseFloat(product.price),
          stock_quantity: product.stock_quantity,
          rating: product.rating ? parseFloat(product.rating) : null,
          similarity,
        };
      })
    );

    // Sort by similarity and take top results
    const topResults = resultsWithSimilarity
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);

    return NextResponse.json({
      success: true,
      query,
      results: topResults,
      message: `Found ${topResults.length} products using vector similarity search`,
    });
  } catch (error: any) {
    console.error('Vector search error:', error);
    return NextResponse.json(
      {
        error: 'Vector search failed',
        details: error.message,
      },
      { status: 500 }
    );
  } finally {
    await pool.end();
  }
}
