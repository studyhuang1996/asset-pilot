import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

// 确保在服务端使用连接池
const connectionString = process.env.DATABASE_URL!;

// 使用 postgres.js 驱动连接 Supabase
// 对于 Server Components 和 Server Actions，使用连接池
const client = postgres(connectionString, {
    prepare: false, // Supabase 要求禁用预处理语句 (Transaction Pooler)
    max: 10, // 最大连接数
});

export const db = drizzle(client, { schema });

// 导出类型供其他模块使用
export type DbClient = typeof db;
