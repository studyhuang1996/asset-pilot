---
description: 初始化一个完整的 Next.js 全栈项目（含数据库、部署方案）
---

# Next.js 全栈项目初始化 Workflow

当用户提供项目需求文档（PR）时，按照以下步骤初始化项目。

---

## 前置条件

用户需要提供的信息：
1. **项目名称**：项目的英文名（小写，用于目录名）
2. **项目需求**：项目功能描述或 PR 文档内容
3. **技术栈偏好**（可选）：默认使用 T3 Stack
4. **数据库选择**（可选）：Supabase（默认）/ PlanetScale / 本地 PostgreSQL
5. **部署平台选择**（可选）：Vercel（默认）/ Docker / 自托管

---

## Step 1: 创建项目目录结构

// turbo
```bash
# 使用 create-next-app 创建项目
npx -y create-next-app@latest <项目名> --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-pnpm
```

## Step 2: 安装核心依赖

// turbo
```bash
cd <项目名>
# ORM 和数据库
pnpm add drizzle-orm postgres
pnpm add -D drizzle-kit

# 表单和校验
pnpm add zod react-hook-form @hookform/resolvers

# 数据获取
pnpm add @tanstack/react-query

# UI 组件（shadcn/ui）
pnpm add clsx tailwind-merge lucide-react

# 日期处理
pnpm add date-fns
```

## Step 3: 初始化 shadcn/ui

// turbo
```bash
npx -y shadcn@latest init -y -d
# 安装常用组件
npx -y shadcn@latest add button card input select form dialog table badge tabs
```

## Step 4: 创建项目配置文件

### 4.1 创建 drizzle.config.ts
```typescript
// drizzle.config.ts
import type { Config } from 'drizzle-kit';

export default {
    schema: './db/schema.ts',
    out: './drizzle',
    dialect: 'postgresql',
    dbCredentials: {
        url: process.env.DATABASE_URL!,
    },
} satisfies Config;
```

### 4.2 创建数据库连接 lib/db.ts
```typescript
// lib/db.ts
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);
export const db = drizzle(client, { schema });
```

### 4.3 创建 .env.local 模板
```bash
# .env.local
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres"

# Supabase API (可选)
NEXT_PUBLIC_SUPABASE_URL="https://[project-ref].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

## Step 5: 创建基础数据库 Schema

根据用户 PR 需求，在 `db/schema.ts` 中定义初始表结构。

基础模板：
```typescript
// db/schema.ts
import { pgTable, serial, text, timestamp, decimal, pgEnum } from 'drizzle-orm/pg-core';

// 示例：用户表
export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    email: text('email').notNull().unique(),
    name: text('name'),
    createdAt: timestamp('created_at').defaultNow(),
});

// 类型导出
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
```

## Step 6: 创建项目目录结构

```
<项目名>/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页
│   └── globals.css        # 全局样式
├── actions/               # Server Actions
│   └── .gitkeep
├── components/            # React 组件
│   ├── ui/               # shadcn/ui 组件
│   └── providers.tsx     # 全局 Provider
├── db/
│   └── schema.ts         # Drizzle Schema
├── lib/
│   ├── db.ts             # 数据库连接
│   ├── utils.ts          # 工具函数
│   └── validations/      # Zod Schema
├── docs/                  # 项目文档
│   ├── pr.md             # 项目需求文档
│   ├── 技术栈.md          # 技术栈说明
│   └── env-setup.md      # 环境配置指南
└── public/               # 静态资源
```

## Step 7: 添加 package.json 脚本

更新 `package.json` 添加以下脚本：
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:push": "drizzle-kit push",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio"
  }
}
```

## Step 8: 创建文档

### 8.1 创建 docs/pr.md
将用户提供的项目需求文档保存到此处。

### 8.2 创建 docs/技术栈.md
```markdown
# 技术栈

| 层级   | 模块       | 技术选型                 |
| ------ | ---------- | ------------------------ |
| 框架   | Framework  | Next.js 14+ (App Router) |
| 语言   | Language   | TypeScript (Strict)      |
| UI     | Component  | shadcn/ui + Tailwind     |
| 表单   | Validation | React Hook Form + Zod    |
| 数据库 | Database   | Supabase (PostgreSQL)    |
| ORM    | ORM        | Drizzle ORM              |
```

### 8.3 创建 docs/env-setup.md
环境变量配置指南，包含 Supabase 连接信息获取步骤。

## Step 9: 部署配置

### 选项 A: Vercel 部署（推荐）
1. 推送代码到 GitHub
2. 在 Vercel 导入项目
3. 配置环境变量 `DATABASE_URL`
4. 自动部署

### 选项 B: Docker 部署
创建 `Dockerfile`：
```dockerfile
FROM node:20-alpine AS base

# 安装依赖
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# 构建
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN corepack enable pnpm && pnpm build

# 运行
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

创建 `docker-compose.yml`：
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
```

## Step 10: 初始化 Git

// turbo
```bash
git init
git add .
git commit -m "feat: 初始化项目"
```

---

## 完成检查清单

- [ ] 项目目录已创建
- [ ] 依赖已安装
- [ ] shadcn/ui 已初始化
- [ ] 数据库 Schema 已定义
- [ ] 环境变量模板已创建
- [ ] 项目文档已生成
- [ ] Git 已初始化

---

## 使用示例

用户调用方式：
```
/init-nextjs-project

项目名: my-awesome-app
需求: 我要做一个待办事项管理系统，支持任务创建、编辑、删除，支持任务分类和优先级
数据库: Supabase
部署: Vercel
```
