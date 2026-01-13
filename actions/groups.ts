'use server';

import { db } from '@/lib/db';
import { accountGroups, accounts } from '@/db/schema';
import { insertGroupSchema, type InsertGroup } from '@/lib/validations/group';
import { revalidatePath } from 'next/cache';
import { eq, desc } from 'drizzle-orm';

// 获取所有分组（带账户信息）
export async function getGroups() {
    try {
        const allGroups = await db.select().from(accountGroups).orderBy(desc(accountGroups.id));
        const allAccounts = await db.select().from(accounts);

        return allGroups.map(group => ({
            ...group,
            account: allAccounts.find(a => a.id === group.accountId),
        }));
    } catch (error) {
        console.error('获取分组失败:', error);
        return [];
    }
}

// 按账户获取分组
export async function getGroupsByAccount(accountId: number) {
    try {
        const result = await db.select()
            .from(accountGroups)
            .where(eq(accountGroups.accountId, accountId))
            .orderBy(accountGroups.name);
        return result;
    } catch (error) {
        console.error('获取账户分组失败:', error);
        return [];
    }
}

// 获取单个分组
export async function getGroupById(id: number) {
    try {
        const result = await db.select().from(accountGroups).where(eq(accountGroups.id, id));
        return result[0] || null;
    } catch (error) {
        console.error('获取分组失败:', error);
        return null;
    }
}

// 创建分组
export async function createGroup(data: InsertGroup) {
    try {
        const validatedData = insertGroupSchema.parse(data);

        const result = await db.insert(accountGroups).values({
            name: validatedData.name,
            accountId: validatedData.accountId,
            groupType: validatedData.groupType,
            balance: validatedData.balance,
        }).returning();

        revalidatePath('/groups');
        revalidatePath('/');
        return { success: true, data: result[0] };
    } catch (error) {
        console.error('创建分组失败:', error);
        return { success: false, error: '创建分组失败' };
    }
}

// 更新分组
export async function updateGroup(id: number, data: Partial<InsertGroup>) {
    try {
        const result = await db.update(accountGroups)
            .set(data)
            .where(eq(accountGroups.id, id))
            .returning();

        if (result.length === 0) {
            return { success: false, error: '分组不存在' };
        }

        revalidatePath('/groups');
        revalidatePath('/');
        return { success: true, data: result[0] };
    } catch (error) {
        console.error('更新分组失败:', error);
        return { success: false, error: '更新分组失败' };
    }
}

// 删除分组
export async function deleteGroup(id: number) {
    try {
        const result = await db.delete(accountGroups).where(eq(accountGroups.id, id)).returning();

        if (result.length === 0) {
            return { success: false, error: '分组不存在' };
        }

        revalidatePath('/groups');
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('删除分组失败:', error);
        return { success: false, error: '删除分组失败' };
    }
}

// 获取分组汇总（按账户分组）
export async function getGroupsSummary() {
    try {
        const allGroups = await db.select().from(accountGroups);
        const allAccounts = await db.select().from(accounts);

        // 按账户ID分组
        const grouped = allAccounts.map(account => ({
            account,
            groups: allGroups.filter(g => g.accountId === account.id),
            totalBalance: allGroups
                .filter(g => g.accountId === account.id)
                .reduce((sum, g) => sum + parseFloat(g.balance || '0'), 0),
        }));

        return grouped.filter(g => g.groups.length > 0);
    } catch (error) {
        console.error('获取分组汇总失败:', error);
        return [];
    }
}
