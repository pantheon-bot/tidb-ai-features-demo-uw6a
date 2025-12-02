/**
 * Database migration runner for TiDB
 * Executes SQL migration files against the TiDB Cloud Serverless cluster
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { createPool } from 'mysql2/promise';

async function runMigration() {
  const dbUrl = process.env.DATABASE_URL;

  if (!dbUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
  }

  console.log('🚀 Starting database migration...');

  // Create connection pool
  const pool = createPool({
    uri: dbUrl,
    ssl: {
      minVersion: 'TLSv1.2',
    },
    multipleStatements: true, // Allow multiple SQL statements
  });

  try {
    // Read migration file
    const migrationPath = join(__dirname, '001_initial_schema.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf-8');

    console.log('📄 Executing migration: 001_initial_schema.sql');

    // Execute migration
    await pool.query(migrationSQL);

    console.log('✅ Migration completed successfully!');
    console.log('\nCreated tables:');
    console.log('  - products (with vector embedding support)');
    console.log('  - documents (knowledge base for RAG)');
    console.log('  - customers (for OLTP + OLAP demo)');
    console.log('  - orders (for analytics queries)');
    console.log('\nSample data inserted:');
    console.log('  - 10 products');
    console.log('  - 8 knowledge base documents');
    console.log('  - 10 customers');
    console.log('  - 17 orders');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run migration
runMigration()
  .then(() => {
    console.log('\n🎉 Database is ready for TiDB AI demo!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Migration error:', error);
    process.exit(1);
  });
