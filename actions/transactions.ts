'use server';

import { db } from '@/lib/db';
import { transactions, accounts } from '@/db/schema';
import { simpleTransactionSchema, type SimpleTransaction } from '@/lib/validations/transaction';
import { revalidatePath } from 'next/cache';
import { eq, desc, sql } from 'drizzle-orm';

// 获取所有交易记录
export async function getTransactions() {
    try {
        const result = await db.select()
            .from(transactions)
            .orderBy(desc(transactions.transTime));
        return result;
    } catch (error) {
        console.error('获取交易记录失败:', error);
        return [];
    }
}

// 创建交易记录
export async function createTransaction(data: SimpleTransaction) {
    try {
        const validatedData = simpleTransactionSchema.parse(data);

        const { type, sourceAccountId, targetAccountId, amount } = validatedData;
        const amountNum = parseFloat(amount);

        // 使用事务确保数据一致性
        const result = await db.transaction(async (tx) => {
            // 根据交易类型更新账户余额
            switch (type) {
                case 'INCOME':
                    if (targetAccountId) {
                        await tx.update(accounts)
                            .set({
                                balance: sql`${accounts.balance} + ${amountNum.toFixed(4)}`
                            })
                            .where(eq(accounts.id, targetAccountId));
                    }
                    break;

                case 'EXPENSE':
                    if (sourceAccountId) {
                        await tx.update(accounts)
                            .set({
                                balance: sql`${accounts.balance} - ${amountNum.toFixed(4)}`
                            })
                            .where(eq(accounts.id, sourceAccountId));
                    }
                    break;

                case 'TRANSFER':
                    if (sourceAccountId && targetAccountId) {
                        await tx.update(accounts)
                            .set({
                                balance: sql`${accounts.balance} - ${amountNum.toFixed(4)}`
                            })
                            .where(eq(accounts.id, sourceAccountId));

                        await tx.update(accounts)
                            .set({
                                balance: sql`${accounts.balance} + ${amountNum.toFixed(4)}`
                            })
                            .where(eq(accounts.id, targetAccountId));
                    }
                    break;

                case 'BUY':
                    if (sourceAccountId) {
                        const fee = validatedData.fee ? parseFloat(validatedData.fee) : 0;
                        const totalDeduct = amountNum + fee;
                        await tx.update(accounts)
                            .set({
                                balance: sql`${accounts.balance} - ${totalDeduct.toFixed(4)}`
                            })
                            .where(eq(accounts.id, sourceAccountId));
                    }
                    break;

                case 'SELL':
                    if (targetAccountId) {
                        const fee = validatedData.fee ? parseFloat(validatedData.fee) : 0;
                        const totalAdd = amountNum - fee;
                        await tx.update(accounts)
                            .set({
                                balance: sql`${accounts.balance} + ${totalAdd.toFixed(4)}`
                            })
                            .where(eq(accounts.id, targetAccountId));
                    }
                    break;
            }

            // 创建交易记录
            const newTransaction = await tx.insert(transactions).values({
                transTime: validatedData.transTime,
                type: validatedData.type,
                sourceAccountId: validatedData.sourceAccountId ?? null,
                targetAccountId: validatedData.targetAccountId ?? null,
                amount: validatedData.amount,
                assetCode: validatedData.assetCode ?? null,
                shares: validatedData.shares ?? null,
                price: validatedData.price ?? null,
                fee: validatedData.fee ?? '0',
                remark: validatedData.remark ?? null,
            }).returning();

            return newTransaction[0];
        });

        revalidatePath('/transactions');
        revalidatePath('/accounts');
        revalidatePath('/');

        return { success: true, data: result };
    } catch (error) {
        console.error('创建交易失败:', error);
        return { success: false, error: '创建交易失败' };
    }
}

// 获取交易统计
export async function getTransactionStats() {
    try {
        const allTransactions = await db.select().from(transactions);

        const stats = {
            totalIncome: 0,
            totalExpense: 0,
            totalTransfer: 0,
            transactionCount: allTransactions.length,
        };

        allTransactions.forEach(t => {
            const amount = parseFloat(t.amount);
            switch (t.type) {
                case 'INCOME':
                    stats.totalIncome += amount;
                    break;
                case 'EXPENSE':
                    stats.totalExpense += amount;
                    break;
                case 'TRANSFER':
                    stats.totalTransfer += amount;
                    break;
            }
        });

        return stats;
    } catch (error) {
        console.error('获取交易统计失败:', error);
        return {
            totalIncome: 0,
            totalExpense: 0,
            totalTransfer: 0,
            transactionCount: 0,
        };
    }
}
