import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { VectorSearch } from '@/components/features/vector-search';
import { HybridSearch } from '@/components/features/hybrid-search';
import { NaturalLanguageQuery } from '@/components/features/natural-language-query';
import { RealTimeAnalytics } from '@/components/features/real-time-analytics';
import { Database, Zap, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-50 dark:from-zinc-950 dark:via-black dark:to-zinc-950">
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Database className="h-8 w-8 text-zinc-900 dark:text-zinc-50" />
            <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              TiDB AI Features Demo
            </h1>
          </div>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-3xl mx-auto">
            Experience TiDB&apos;s powerful AI capabilities: vector embeddings, hybrid search,
            natural language queries, and real-time analytics on live transactional data.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" />
              Vector Search
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <Zap className="h-3 w-3" />
              HTAP Architecture
            </Badge>
            <Badge variant="secondary">Hybrid Search</Badge>
            <Badge variant="secondary">Natural Language SQL</Badge>
            <Badge variant="secondary">Zero ETL Lag</Badge>
          </div>
        </div>

        {/* Key Features Overview */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <h3 className="font-semibold mb-2 text-zinc-900 dark:text-zinc-50">Unified Database</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Vectors, SQL, and analytics in one system. No need for separate vector databases or data warehouses.
            </p>
          </div>
          <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <h3 className="font-semibold mb-2 text-zinc-900 dark:text-zinc-50">Real-time Insights</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Run analytical queries on fresh transactional data with TiDB&apos;s HTAP architecture and zero ETL lag.
            </p>
          </div>
          <div className="p-6 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <h3 className="font-semibold mb-2 text-zinc-900 dark:text-zinc-50">AI-Native Features</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Built-in support for embeddings, semantic search, and integration with OpenAI, Bedrock, and Gemini.
            </p>
          </div>
        </div>

        {/* Interactive Demos */}
        <Tabs defaultValue="vector" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 h-auto">
            <TabsTrigger value="vector" className="text-sm">
              Vector Search
            </TabsTrigger>
            <TabsTrigger value="hybrid" className="text-sm">
              Hybrid Search
            </TabsTrigger>
            <TabsTrigger value="nlq" className="text-sm">
              Natural Language
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-sm">
              Real-time Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="vector" className="space-y-4">
            <VectorSearch />
          </TabsContent>

          <TabsContent value="hybrid" className="space-y-4">
            <HybridSearch />
          </TabsContent>

          <TabsContent value="nlq" className="space-y-4">
            <NaturalLanguageQuery />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <RealTimeAnalytics />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-600 dark:text-zinc-400">
          <p>
            Built with{' '}
            <a
              href="https://www.pingcap.com/ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-zinc-900 dark:text-zinc-50 hover:underline"
            >
              TiDB Cloud
            </a>
            {' '}&middot;{' '}
            Powered by Next.js 16, React 19, and OpenAI
          </p>
        </div>
      </main>
    </div>
  );
}
