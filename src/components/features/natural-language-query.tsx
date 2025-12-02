"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { MessageSquare, Loader2, Code } from 'lucide-react';

export function NaturalLanguageQuery() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const exampleQuestions = [
    'What are the top 5 best-selling products?',
    'Show me customers who spent more than $1000',
    'Which category has the highest revenue?',
    'How many pending orders are there?',
  ];

  const handleQuery = async () => {
    if (!question.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/query/natural-language', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Query failed');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Natural Language to SQL
        </CardTitle>
        <CardDescription>
          Ask questions in plain English. GPT-4 generates SQL queries and TiDB executes them in real-time.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Textarea
            placeholder="Ask a question about the database..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="min-h-[80px]"
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleQuery} disabled={loading || !question.trim()}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Ask Question
            </Button>
            {exampleQuestions.map((q, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => setQuestion(q)}
                disabled={loading}
              >
                {q}
              </Button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-3">
            <div className="rounded-lg bg-zinc-50 dark:bg-zinc-900 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Code className="h-4 w-4" />
                Generated SQL
              </div>
              <pre className="text-xs overflow-x-auto bg-white dark:bg-black p-3 rounded border border-zinc-200 dark:border-zinc-800">
                <code>{result.sql}</code>
              </pre>
            </div>

            <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-4 space-y-2">
              <div className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Answer
              </div>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                {result.explanation}
              </p>
            </div>

            <div className="rounded-lg bg-zinc-50 dark:bg-zinc-900 p-4 space-y-2">
              <div className="text-sm font-medium">
                Results ({result.resultCount} rows)
              </div>
              <div className="overflow-x-auto">
                <pre className="text-xs">
                  <code>{JSON.stringify(result.results, null, 2)}</code>
                </pre>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
