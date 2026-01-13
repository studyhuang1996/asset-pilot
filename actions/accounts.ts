'use server';

import { db } from '@/lib/db';
import { accounts } from '@/db/schema';
import { insertAccountSchema, type InsertAccount } from '@/lib/validations/account';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';

// 获取所有账户
export async function getAccounts() {
    try {
        const result = await db.select().from(accounts).orderBy(accounts.id);
        return result;
    } catch (error) {
        console.error('获取账户失败:', error);
        return [];
    }
}

// 获取单个账户
export async function getAccountById(id: number) {
    try {
        const result = await db.select().from(accounts).where(eq(accounts.id, id));
        return result[0] || null;
    } catch (error) {
        console.error('获取账户失败:', error);
        return null;
    }
}

// 创建账户
export async function createAccount(data: InsertAccount) {
    try {
        const validatedData = insertAccountSchema.parse(data);

        const result = await db.insert(accounts).values({
            name: validatedData.name,
            type: validatedData.type,
            balance: validatedData.balance,
        }).returning();

        revalidatePath('/accounts');
        revalidatePath('/');
        return { success: true, data: result[0] };
    } catch (error) {
        console.error('创建账户失败:', error);
        return { success: false, error: '创建账户失败' };
    }
}

// 更新账户
export async function updateAccount(id: number, data: Partial<InsertAccount>) {
    try {
        const result = await db.update(accounts)
            .set(data)
            .where(eq(accounts.id, id))
            .returning();

        if (result.length === 0) {
            return { success: false, error: '账户不存在' };
        }

        revalidatePath('/accounts');
        revalidatePath('/');
        return { success: true, data: result[0] };
    } catch (error) {
        console.error('更新账户失败:', error);
        return { success: false, error: '更新账户失败' };
    }
}

// 删除账户
export async function deleteAccount(id: number) {
    try {
        const result = await db.delete(accounts).where(eq(accounts.id, id)).returning();

        if (result.length === 0) {
            return { success: false, error: '账户不存在' };
        }

        revalidatePath('/accounts');
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('删除账户失败:', error);
        return { success: false, error: '删除账户失败' };
    }
}

// 计算净资产
export async function getNetWorth() {
    try {
        const allAccounts = await db.select().from(accounts);
        const total = allAccounts.reduce((sum, account) => {
            return sum + parseFloat(account.balance);
        }, 0);
        return total;
    } catch (error) {
        console.error('计算净资产失败:', error);
        return 0;
    }
}

// 按类型获取账户汇总
export async function getAccountsSummary() {
    try {
        const allAccounts = await db.select().from(accounts);
        const summary = allAccounts.reduce((acc, account) => {
            const type = account.type;
            if (!acc[type]) {
                acc[type] = { count: 0, total: 0 };
            }
            acc[type].count += 1;
            acc[type].total += parseFloat(account.balance);
            return acc;
        }, {} as Record<string, { count: number; total: number }>);

        return summary;
    } catch (error) {
        console.error('获取账户汇总失败:', error);
        return {};
    }
}
