import { Generated, ColumnType } from 'kysely';

export interface DB {
  products: ProductsTable;
  documents: DocumentsTable;
  customers: CustomersTable;
  orders: OrdersTable;
}

export interface ProductsTable {
  id: Generated<number>;
  name: string;
  description: string;
  category: string;
  price: string; // DECIMAL stored as string
  stock_quantity: number;
  rating: string | null; // DECIMAL stored as string
  embedding: string | null; // JSON stored as string
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface DocumentsTable {
  id: Generated<number>;
  title: string;
  content: string;
  doc_type: string;
  tags: string | null; // JSON stored as string
  embedding: string | null; // JSON stored as string
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface CustomersTable {
  id: Generated<number>;
  name: string;
  email: string;
  location: string | null;
  signup_date: Date;
  total_spent: string; // DECIMAL stored as string
  created_at: Generated<Date>;
}

export interface OrdersTable {
  id: Generated<number>;
  customer_id: number;
  product_id: number;
  quantity: number;
  total_amount: string; // DECIMAL stored as string
  status: string;
  order_date: Generated<Date>;
}