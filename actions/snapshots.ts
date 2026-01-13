'use server';

import { db } from '@/lib/db';
import { dailySnapshots } from '@/db/schema';
import { desc } from 'drizzle-orm';

// 获取每日快照数据
export async function getDailySnapshots(limit = 30) {
    try {
        const result = await db.select()
            .from(dailySnapshots)
            .orderBy(desc(dailySnapshots.date))
            .limit(limit);
        return result.reverse(); // 按日期升序返回
    } catch (error) {
        console.error('获取每日快照失败:', error);
        return [];
    }
}

// 获取最新快照
export async function getLatestSnapshot() {
    try {
        const result = await db.select()
            .from(dailySnapshots)
            .orderBy(desc(dailySnapshots.date))
            .limit(1);
        return result[0] || null;
    } catch (error) {
        console.error('获取最新快照失败:', error);
        return null;
    }
}
