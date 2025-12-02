/**
 * Real-time Analytics API
 * Demonstrates TiDB's HTAP capabilities - analytics on fresh transactional data
 */

import { NextRequest, NextResponse } from 'next/server';
import { createPool } from 'mysql2/promise';

export async function GET(request: NextRequest) {
  const pool = createPool({
    uri: process.env.DATABASE_URL!,
    ssl: {
      minVersion: 'TLSv1.2',
    },
  });

  try {
    // Run multiple analytical queries in parallel to showcase HTAP performance

    const [topProductsRows] = await pool.query<any[]>(`
      SELECT
        p.name,
        p.category,
        SUM(o.quantity) as total_sold,
        SUM(o.total_amount) as revenue
      FROM orders o
      INNER JOIN products p ON p.id = o.product_id
      WHERE o.status = 'completed'
      GROUP BY p.id, p.name, p.category
      ORDER BY SUM(o.quantity) DESC
      LIMIT 5
    `);

    const [customerStatsRows] = await pool.query<any[]>(`
      SELECT
        COUNT(*) as total_customers,
        AVG(total_spent) as avg_spent,
        MAX(total_spent) as max_spent,
        MIN(total_spent) as min_spent
      FROM customers
    `);

    const [recentOrdersRows] = await pool.query<any[]>(`
      SELECT
        o.id,
        c.name as customer_name,
        p.name as product_name,
        o.quantity,
        o.total_amount,
        o.status,
        o.order_date
      FROM orders o
      INNER JOIN customers c ON c.id = o.customer_id
      INNER JOIN products p ON p.id = o.product_id
      ORDER BY o.order_date DESC
      LIMIT 10
    `);

    const [categoryRevenueRows] = await pool.query<any[]>(`
      SELECT
        p.category,
        SUM(o.total_amount) as revenue,
        COUNT(o.id) as order_count
      FROM orders o
      INNER JOIN products p ON p.id = o.product_id
      WHERE o.status = 'completed'
      GROUP BY p.category
      ORDER BY SUM(o.total_amount) DESC
    `);

    const [orderStatusRows] = await pool.query<any[]>(`
      SELECT
        status,
        COUNT(*) as count,
        SUM(total_amount) as total_amount
      FROM orders
      GROUP BY status
    `);

    const customerStats = customerStatsRows[0];

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      analytics: {
        topProducts: topProductsRows.map((p: any) => ({
          name: p.name,
          category: p.category,
          totalSold: p.total_sold,
          revenue: parseFloat(p.revenue),
        })),
        customerStats: customerStats
          ? {
              totalCustomers: customerStats.total_customers,
              avgSpent: parseFloat(customerStats.avg_spent),
              maxSpent: parseFloat(customerStats.max_spent),
              minSpent: parseFloat(customerStats.min_spent),
            }
          : null,
        recentOrders: recentOrdersRows.map((o: any) => ({
          id: o.id,
          customerName: o.customer_name,
          productName: o.product_name,
          quantity: o.quantity,
          totalAmount: parseFloat(o.total_amount),
          status: o.status,
          orderDate: o.order_date,
        })),
        categoryRevenue: categoryRevenueRows.map((c: any) => ({
          category: c.category,
          revenue: parseFloat(c.revenue),
          orderCount: c.order_count,
        })),
        orderStatusDistribution: orderStatusRows.map((s: any) => ({
          status: s.status,
          count: s.count,
          totalAmount: parseFloat(s.total_amount),
        })),
      },
      message: 'Real-time analytics powered by TiDB HTAP',
    });
  } catch (error: any) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      {
        error: 'Analytics query failed',
        details: error.message,
      },
      { status: 500 }
    );
  } finally {
    await pool.end();
  }
}
