/**
 * OpenAI utilities for TiDB AI demo
 * Handles embeddings generation and LLM interactions
 */

import OpenAI from 'openai';

// Initialize OpenAI client
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

/**
 * Generate embedding vector for text using OpenAI
 * @param text Text to embed
 * @returns Embedding vector as number array
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });

  return response.data[0].embedding;
}

/**
 * Calculate cosine similarity between two vectors
 * @param a First vector
 * @param b Second vector
 * @returns Similarity score (0 to 1, higher is more similar)
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    magnitudeA += a[i] * a[i];
    magnitudeB += b[i] * b[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * Generate SQL query from natural language using GPT
 * @param question Natural language question
 * @param schema Database schema context
 * @returns Generated SQL query
 */
export async function generateSQLFromNaturalLanguage(
  question: string,
  schema: string
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a SQL expert. Generate MySQL-compatible SQL queries based on natural language questions.

Database schema:
${schema}

Rules:
- Return ONLY the SQL query, no explanations or markdown
- Use MySQL syntax
- Keep queries safe (SELECT only, no DELETE/UPDATE/DROP)
- Use appropriate JOINs when needed
- Add LIMIT clauses when appropriate
- Use proper WHERE clauses for filtering`,
      },
      {
        role: 'user',
        content: question,
      },
    ],
    temperature: 0.3,
    max_tokens: 500,
  });

  return response.choices[0].message.content?.trim() || '';
}

/**
 * Generate natural language explanation of SQL results
 * @param question Original question
 * @param results Query results
 * @returns Natural language explanation
 */
export async function explainResults(
  question: string,
  results: any[]
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content:
          'You are a helpful assistant that explains database query results in natural language. Be concise and clear.',
      },
      {
        role: 'user',
        content: `Question: ${question}\n\nResults:\n${JSON.stringify(results, null, 2)}\n\nProvide a clear, concise explanation of these results.`,
      },
    ],
    temperature: 0.7,
    max_tokens: 300,
  });

  return response.choices[0].message.content?.trim() || '';
}
