-- TiDB AI Demo Schema
-- This migration sets up tables to demonstrate TiDB's AI capabilities:
-- 1. Vector search with embeddings
-- 2. Real-time analytics (HTAP)
-- 3. RAG for product recommendations
-- 4. Natural language to SQL

-- Products table with vector embeddings for semantic search
CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  rating DECIMAL(3, 2) DEFAULT 0.00,
  -- Vector embedding column (1536 dimensions for OpenAI text-embedding-3-small)
  -- Note: TiDB supports vector types, but for compatibility we'll store as JSON
  embedding JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_price (price),
  INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Knowledge base documents for RAG
CREATE TABLE IF NOT EXISTS documents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  doc_type VARCHAR(50) NOT NULL, -- 'guide', 'faq', 'tutorial', 'documentation'
  tags JSON,
  embedding JSON, -- Vector embedding for semantic search
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_doc_type (doc_type)
  -- Note: FULLTEXT index removed - not supported in TiDB Cloud Serverless
  -- Using LIKE-based keyword search instead
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Customers table for OLTP + OLAP demo
CREATE TABLE IF NOT EXISTS customers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  location VARCHAR(100),
  signup_date DATE NOT NULL,
  total_spent DECIMAL(10, 2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_location (location),
  INDEX idx_signup_date (signup_date),
  INDEX idx_total_spent (total_spent)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders table for analytics and natural language queries
CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) NOT NULL, -- 'pending', 'completed', 'cancelled'
  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  INDEX idx_customer_id (customer_id),
  INDEX idx_product_id (product_id),
  INDEX idx_status (status),
  INDEX idx_order_date (order_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample products
INSERT INTO products (name, description, category, price, stock_quantity, rating) VALUES
('Wireless Noise-Cancelling Headphones', 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and superior sound quality. Perfect for travel and focused work sessions.', 'Electronics', 299.99, 45, 4.8),
('Ergonomic Office Chair', 'Adjustable lumbar support, breathable mesh back, and customizable armrests. Designed for all-day comfort during long work sessions.', 'Furniture', 449.99, 23, 4.6),
('Smart Fitness Watch', 'Track your workouts, monitor heart rate, sleep patterns, and receive notifications. Water-resistant with 7-day battery life.', 'Electronics', 199.99, 78, 4.7),
('Organic Coffee Beans - Dark Roast', 'Single-origin Ethiopian coffee beans, fair-trade certified. Rich, bold flavor with notes of chocolate and berries.', 'Food & Beverage', 24.99, 156, 4.9),
('Portable Laptop Stand', 'Lightweight aluminum stand with adjustable height and angle. Improves posture and reduces neck strain while working.', 'Accessories', 49.99, 92, 4.5),
('High-Performance Blender', '1500W motor with 10 speed settings. Perfect for smoothies, soups, and nut butters. BPA-free and dishwasher safe.', 'Kitchen', 179.99, 34, 4.7),
('Yoga Mat with Alignment Markers', 'Extra-thick 6mm cushioning with non-slip surface. Includes carrying strap and alignment guides for proper form.', 'Sports', 39.99, 67, 4.6),
('Smart LED Desk Lamp', 'Adjustable color temperature and brightness with USB charging port. Eye-care technology reduces strain during late-night work.', 'Home', 59.99, 88, 4.4),
('Wireless Mechanical Keyboard', 'Tactile switches with RGB backlighting. Connects via Bluetooth or USB-C. Compatible with Windows, Mac, and tablets.', 'Electronics', 129.99, 41, 4.8),
('Insulated Water Bottle', '32oz stainless steel bottle keeps drinks cold for 24 hours or hot for 12 hours. Leak-proof lid and wide mouth opening.', 'Sports', 34.99, 124, 4.7);

-- Insert sample knowledge base documents
INSERT INTO documents (title, content, doc_type, tags) VALUES
('Getting Started with TiDB Vector Search', 'TiDB supports vector embeddings natively, allowing you to build RAG applications without managing separate vector databases. You can store embeddings alongside your transactional data and perform semantic search with SQL queries. This unified approach eliminates data synchronization issues and reduces operational complexity.', 'guide', '["vector-search", "embeddings", "rag", "getting-started"]'),
('Real-time Analytics with TiDB HTAP', 'TiDB''s Hybrid Transactional/Analytical Processing (HTAP) architecture enables real-time analytics on fresh data without ETL pipelines. The columnar storage engine (TiFlash) automatically syncs with the row-based engine (TiKV), providing up-to-date insights with zero lag. Perfect for dashboards and reporting that need the latest data.', 'documentation', '["htap", "analytics", "real-time", "tiflash"]'),
('Building AI Agents with TiDB', 'TiDB''s instant branching feature creates isolated database environments in milliseconds using copy-on-write storage. This is ideal for AI agents that need to test multiple strategies simultaneously without affecting production data. Each agent can work in its own branch, and successful changes can be merged back efficiently.', 'tutorial', '["ai-agents", "branching", "isolation", "testing"]'),
('Hybrid Search Best Practices', 'Combine traditional full-text search with modern vector similarity for superior results. Use full-text indexes for exact keyword matches and vector embeddings for semantic understanding. TiDB allows you to perform both searches in a single query, scoring and ranking results based on multiple relevance signals.', 'guide', '["hybrid-search", "full-text", "vector", "best-practices"]'),
('Cost Optimization for AI Workloads', 'TiDB''s auto-scaling and scale-to-zero capabilities help manage unpredictable AI workload spikes efficiently. The pay-per-use model with Request Unit (RU) metering provides cost visibility per agent, tenant, or branch. Scale resources automatically during peak demand and scale down to zero during idle periods to minimize costs.', 'documentation', '["cost", "scaling", "optimization", "pricing"]'),
('Multi-modal Search Implementation', 'TiDB''s auto-embedding feature can generate vectors from text, images, and documents automatically. Use built-in embedding models or integrate with OpenAI, Amazon Bedrock, or Google Gemini. Store embeddings alongside your data and perform similarity searches across different content types seamlessly.', 'tutorial', '["multimodal", "embeddings", "images", "text-search"]'),
('Product Recommendation Systems', 'Build real-time recommendation engines that update as your inventory changes. Store product embeddings in TiDB and perform vector similarity searches to find related items. Combine with transactional data like purchase history and ratings to create personalized recommendations that reflect current availability.', 'guide', '["recommendations", "personalization", "e-commerce", "vector-search"]'),
('Natural Language to SQL', 'Enable users to query your database using natural language by combining TiDB with LLMs. Parse user questions, generate SQL queries, execute them against TiDB, and return natural language responses. TiDB''s MySQL compatibility ensures broad integration with AI frameworks like LangChain and LlamaIndex.', 'tutorial', '["nl2sql", "llm", "natural-language", "sql-generation"]');

-- Insert sample customers
INSERT INTO customers (name, email, location, signup_date, total_spent) VALUES
('Alice Johnson', 'alice.johnson@example.com', 'San Francisco', '2024-01-15', 1249.95),
('Bob Smith', 'bob.smith@example.com', 'New York', '2024-02-20', 899.50),
('Carol Davis', 'carol.davis@example.com', 'Austin', '2024-03-10', 2150.75),
('David Wilson', 'david.wilson@example.com', 'Seattle', '2024-04-05', 650.25),
('Emma Brown', 'emma.brown@example.com', 'Boston', '2024-05-12', 1780.00),
('Frank Miller', 'frank.miller@example.com', 'Denver', '2024-06-18', 430.50),
('Grace Lee', 'grace.lee@example.com', 'Los Angeles', '2024-07-22', 3250.99),
('Henry Chen', 'henry.chen@example.com', 'Chicago', '2024-08-30', 890.75),
('Ivy Martinez', 'ivy.martinez@example.com', 'Miami', '2024-09-14', 1560.25),
('Jack Thompson', 'jack.thompson@example.com', 'Portland', '2024-10-08', 720.50);

-- Insert sample orders
INSERT INTO orders (customer_id, product_id, quantity, total_amount, status, order_date) VALUES
(1, 1, 1, 299.99, 'completed', '2024-11-01 10:30:00'),
(1, 4, 3, 74.97, 'completed', '2024-11-05 14:20:00'),
(2, 3, 1, 199.99, 'completed', '2024-11-02 09:15:00'),
(3, 2, 1, 449.99, 'completed', '2024-11-03 16:45:00'),
(3, 5, 2, 99.98, 'completed', '2024-11-03 16:50:00'),
(4, 7, 1, 39.99, 'completed', '2024-11-06 11:00:00'),
(5, 6, 1, 179.99, 'completed', '2024-11-07 13:30:00'),
(5, 8, 1, 59.99, 'completed', '2024-11-08 10:00:00'),
(6, 10, 2, 69.98, 'completed', '2024-11-09 15:20:00'),
(7, 9, 1, 129.99, 'completed', '2024-11-10 12:00:00'),
(7, 1, 1, 299.99, 'completed', '2024-11-11 14:30:00'),
(8, 4, 5, 124.95, 'completed', '2024-11-12 09:45:00'),
(9, 3, 2, 399.98, 'completed', '2024-11-13 16:00:00'),
(10, 5, 1, 49.99, 'completed', '2024-11-14 11:30:00'),
(1, 7, 2, 79.98, 'pending', '2024-11-28 10:00:00'),
(2, 6, 1, 179.99, 'pending', '2024-11-29 14:15:00'),
(3, 10, 3, 104.97, 'pending', '2024-11-30 09:30:00');
