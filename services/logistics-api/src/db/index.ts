import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL || 'postgresql://admin:password123@localhost:5432/logistics_db';

const client = postgres(connectionString);
export const db = drizzle(client, { schema });
