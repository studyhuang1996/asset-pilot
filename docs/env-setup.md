# Supabase 环境变量配置指南

## 1. 创建 `.env.local` 文件

在项目根目录创建 `.env.local` 文件，并填入以下内容：

```bash
# Supabase 数据库连接
# 获取方式: Supabase Dashboard -> Settings -> Database -> Connection string -> URI
# 注意: 使用 Transaction Pooler (端口 6543) 或 Session Pooler (端口 5432)
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres"

# Supabase API (可选，用于客户端认证)
NEXT_PUBLIC_SUPABASE_URL="https://[project-ref].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

## 2. 获取连接字符串

1. 登录 [Supabase Dashboard](https://supabase.com/dashboard)
2. 选择你的项目
3. 进入 **Settings** → **Database**
4. 在 **Connection string** 部分，选择 **URI** 格式
5. 选择连接模式：
   - **Transaction Pooler (端口 6543)**: 推荐用于 Serverless 环境
   - **Session Pooler (端口 5432)**: 适用于长连接场景

## 3. 初始化数据库

配置好环境变量后，运行以下命令将 Schema 推送到 Supabase：

```bash
npm run db:push
```

或生成迁移文件：

```bash
npm run db:generate
npm run db:migrate
```
