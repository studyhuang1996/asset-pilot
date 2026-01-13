'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { DailySnapshot } from '@/db/schema';
import { format, parseISO } from 'date-fns';

interface NetWorthChartProps {
    data: DailySnapshot[];
}

export function NetWorthChart({ data }: NetWorthChartProps) {
    const chartData = data.map(item => ({
        date: item.date,
        netWorth: parseFloat(item.netWorth || '0'),
        totalAsset: parseFloat(item.totalAsset || '0'),
    }));

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('zh-CN', {
            style: 'currency',
            currency: 'CNY',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorTotalAsset" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                        dataKey="date"
                        stroke="#64748b"
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        tickFormatter={(value) => {
                            try {
                                return format(parseISO(value), 'MM/dd');
                            } catch {
                                return value;
                            }
                        }}
                    />
                    <YAxis
                        stroke="#64748b"
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        tickFormatter={(value) => `${(value / 10000).toFixed(0)}万`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            color: '#e2e8f0',
                        }}
                        formatter={(value, name) => [
                            formatCurrency(value as number),
                            name === 'netWorth' ? '净资产' : '总资产',
                        ]}
                        labelFormatter={(label) => {
                            try {
                                return format(parseISO(label), 'yyyy年MM月dd日');
                            } catch {
                                return label;
                            }
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="totalAsset"
                        stroke="#10b981"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorTotalAsset)"
                    />
                    <Area
                        type="monotone"
                        dataKey="netWorth"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorNetWorth)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
