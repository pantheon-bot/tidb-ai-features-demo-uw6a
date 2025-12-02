"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Loader2, RefreshCw } from 'lucide-react';

interface Analytics {
  topProducts: Array<{
    name: string;
    category: string;
    totalSold: number;
    revenue: number;
  }>;
  customerStats: {
    totalCustomers: number;
    avgSpent: number;
    maxSpent: number;
    minSpent: number;
  };
  categoryRevenue: Array<{
    category: string;
    revenue: number;
    orderCount: number;
  }>;
  orderStatusDistribution: Array<{
    status: string;
    count: number;
    totalAmount: number;
  }>;
}

export function RealTimeAnalytics() {
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/analytics');
      const data = await response.json();

      if (data.success) {
        setAnalytics(data.analytics);
        setLastUpdated(new Date());
      } else {
        setError(data.error || 'Failed to load analytics');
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
          <BarChart3 className="h-5 w-5" />
          Real-time Analytics (HTAP)
        </CardTitle>
        <CardDescription>
          Analytics queries run directly on fresh transactional data with zero ETL lag. TiDB&apos;s HTAP architecture enables instant insights.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Button onClick={fetchAnalytics} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {analytics ? 'Refresh Analytics' : 'Load Analytics'}
          </Button>
          {lastUpdated && (
            <span className="text-xs text-zinc-500">
              Updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        )}

        {analytics && (
          <div className="space-y-4">
            {/* Customer Stats */}
            <Card className="border-zinc-200 dark:border-zinc-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Customer Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-zinc-500">Total Customers</div>
                    <div className="text-2xl font-bold">{analytics.customerStats.totalCustomers}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500">Avg Spent</div>
                    <div className="text-2xl font-bold">${analytics.customerStats.avgSpent.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500">Max Spent</div>
                    <div className="text-2xl font-bold">${analytics.customerStats.maxSpent.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500">Min Spent</div>
                    <div className="text-2xl font-bold">${analytics.customerStats.minSpent.toFixed(2)}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Products */}
            <Card className="border-zinc-200 dark:border-zinc-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Top Selling Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analytics.topProducts.map((product, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded bg-zinc-50 dark:bg-zinc-900"
                    >
                      <div>
                        <div className="font-medium text-sm">{product.name}</div>
                        <div className="text-xs text-zinc-500">
                          {product.totalSold} units sold
                        </div>
                      </div>
                      <Badge variant="secondary">${product.revenue.toFixed(2)}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category Revenue */}
            <Card className="border-zinc-200 dark:border-zinc-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Revenue by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analytics.categoryRevenue.map((cat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded bg-zinc-50 dark:bg-zinc-900"
                    >
                      <div>
                        <div className="font-medium text-sm">{cat.category}</div>
                        <div className="text-xs text-zinc-500">
                          {cat.orderCount} orders
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">${cat.revenue.toFixed(2)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Order Status */}
            <Card className="border-zinc-200 dark:border-zinc-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Order Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {analytics.orderStatusDistribution.map((status, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded bg-zinc-50 dark:bg-zinc-900"
                    >
                      <Badge className="mb-2">{status.status}</Badge>
                      <div className="text-2xl font-bold">{status.count}</div>
                      <div className="text-xs text-zinc-500">
                        ${status.totalAmount.toFixed(2)} total
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
