/**
 * Natural Language to SQL API
 * Demonstrates LLM integration with TiDB for natural language queries
 */

import { NextRequest, NextResponse } from 'next/server';
import { createPool } from 'mysql2/promise';
import {
  generateSQLFromNaturalLanguage,
  explainResults,
} from '@/lib/openai';

// Database schema for LLM context
const DATABASE_SCHEMA = `
Tables:

1. products
   - id (INT, primary key)
   - name (VARCHAR)
   - description (TEXT)
   - category (VARCHAR)
   - price (DECIMAL)
   - stock_quantity (INT)
   - rating (DECIMAL)
   - created_at (TIMESTAMP)

2. customers
   - id (INT, primary key)
   - name (VARCHAR)
   - email (VARCHAR)
   - location (VARCHAR)
   - signup_date (DATE)
   - total_spent (DECIMAL)
   - created_at (TIMESTAMP)

3. orders
   - id (INT, primary key)
   - customer_id (INT, foreign key -> customers.id)
   - product_id (INT, foreign key -> products.id)
   - quantity (INT)
   - total_amount (DECIMAL)
   - status (VARCHAR: 'pending', 'completed', 'cancelled')
   - order_date (TIMESTAMP)

4. documents
   - id (INT, primary key)
   - title (VARCHAR)
   - content (TEXT)
   - doc_type (VARCHAR: 'guide', 'faq', 'tutorial', 'documentation')
   - tags (JSON)
   - created_at (TIMESTAMP)
`;

export async function POST(request: NextRequest) {
  const pool = createPool({
    uri: process.env.DATABASE_URL!,
    ssl: {
      minVersion: 'TLSv1.2',
    },
  });

  try {
    const { question } = await request.json();

    if (!question || typeof question !== 'string') {
      return NextResponse.json(
        { error: 'Question parameter is required' },
        { status: 400 }
      );
    }

    // Step 1: Generate SQL from natural language
    const generatedSQL = await generateSQLFromNaturalLanguage(
      question,
      DATABASE_SCHEMA
    );

    // Safety check: ensure it's a SELECT query only
    const sqlUpper = generatedSQL.trim().toUpperCase();
    if (!sqlUpper.startsWith('SELECT')) {
      return NextResponse.json(
        {
          error: 'Only SELECT queries are allowed for safety',
          generatedSQL,
        },
        { status: 400 }
      );
    }

    // Step 2: Execute the query
    const [rows] = await pool.query(generatedSQL);

    // Step 3: Generate natural language explanation
    const explanation = await explainResults(question, rows as any[]);

    return NextResponse.json({
      success: true,
      question,
      sql: generatedSQL,
      results: rows,
      explanation,
      resultCount: Array.isArray(rows) ? rows.length : 0,
    });
  } catch (error: any) {
    console.error('Natural language query error:', error);
    return NextResponse.json(
      {
        error: 'Natural language query failed',
        details: error.message,
      },
      { status: 500 }
    );
  } finally {
    await pool.end();
  }
}
