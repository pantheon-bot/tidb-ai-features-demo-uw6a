"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileSearch, Loader2 } from 'lucide-react';

interface Document {
  id: number;
  title: string;
  content: string;
  doc_type: string;
  tags: string[];
  scores: {
    hybrid: number;
    semantic: number;
    fullText: number;
  };
}

export function HybridSearch() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Document[]>([]);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResults([]);

    try {
      const response = await fetch('/api/search/hybrid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, limit: 5 }),
      });

      const data = await response.json();

      if (data.success) {
        setResults(data.results);
      } else {
        setError(data.error || 'Search failed');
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
          <FileSearch className="h-5 w-5" />
          Hybrid Search - Knowledge Base
        </CardTitle>
        <CardDescription>
          Combines full-text search with vector similarity. Try keywords like &quot;HTAP&quot; or concepts like &quot;cost optimization&quot;.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Try: 'vector search' or 'real-time analytics'"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={loading || !query.trim()}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
          </Button>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((doc) => (
              <Card key={doc.id} className="border-zinc-200 dark:border-zinc-800">
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-semibold">{doc.title}</h4>
                      <Badge variant="outline">{doc.doc_type}</Badge>
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                      {doc.content}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {doc.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                      <div className="text-center">
                        <div className="text-xs text-zinc-500">Hybrid</div>
                        <div className="font-semibold text-sm">
                          {(doc.scores.hybrid * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-zinc-500">Semantic</div>
                        <div className="font-semibold text-sm">
                          {(doc.scores.semantic * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-zinc-500">Full-text</div>
                        <div className="font-semibold text-sm">
                          {(doc.scores.fullText * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
