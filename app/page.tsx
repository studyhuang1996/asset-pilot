import { getAccounts, getNetWorth, getAccountsSummary } from '@/actions/accounts';
import { getTransactionStats } from '@/actions/transactions';
import { getDailySnapshots } from '@/actions/snapshots';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  PiggyBank
} from 'lucide-react';
import { NetWorthChart } from '@/components/charts/net-worth-chart';

export default async function DashboardPage() {
  const [netWorth, accountsSummary, transactionStats, dailySnapshotsData] = await Promise.all([
    getNetWorth(),
    getAccountsSummary(),
    getTransactionStats(),
    getDailySnapshots(),
  ]);

  // 计算日盈亏
  const latestSnapshot = dailySnapshotsData[dailySnapshotsData.length - 1];
  const dayPnl = parseFloat(latestSnapshot?.dayPnl || '0');
  const dayReturnRate = parseFloat(latestSnapshot?.dayReturnRate || '0') * 100;

  // 格式化金额
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">仪表盘</h1>
        <p className="text-slate-400 mt-1">资产概览与投资分析</p>
      </div>

      {/* KPI 卡片网格 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* 净资产 */}
        <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0 text-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-blue-100">净资产</CardTitle>
            <PiggyBank className="h-5 w-5 text-blue-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(netWorth)}</div>
            <div className="flex items-center gap-1 mt-1">
              {dayPnl >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-300" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-300" />
              )}
              <span className={`text-sm ${dayPnl >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                {dayPnl >= 0 ? '+' : ''}{formatCurrency(dayPnl)} ({dayReturnRate.toFixed(2)}%)
              </span>
            </div>
          </CardContent>
        </Card>

        {/* 今日收入 */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">累计收入</CardTitle>
            <ArrowUpRight className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              {formatCurrency(transactionStats.totalIncome)}
            </div>
            <p className="text-xs text-slate-500 mt-1">共 {transactionStats.transactionCount} 笔交易</p>
          </CardContent>
        </Card>

        {/* 今日支出 */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">累计支出</CardTitle>
            <ArrowDownRight className="h-5 w-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {formatCurrency(transactionStats.totalExpense)}
            </div>
            <p className="text-xs text-slate-500 mt-1">节省开支，增加储蓄</p>
          </CardContent>
        </Card>

        {/* 账户数量 */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">账户数</CardTitle>
            <Wallet className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.values(accountsSummary).reduce((sum, item) => sum + item.count, 0)}
            </div>
            <div className="flex gap-2 mt-1 flex-wrap">
              {Object.entries(accountsSummary).map(([type, data]) => (
                <Badge key={type} variant="secondary" className="bg-slate-700 text-slate-300">
                  {type}: {data.count}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 图表区域 */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* 净值曲线 */}
        <Card className="bg-slate-800/50 border-slate-700 lg:col-span-2">
          <CardHeader>
            <CardTitle>净值走势</CardTitle>
            <CardDescription className="text-slate-400">过去30天资产变化趋势</CardDescription>
          </CardHeader>
          <CardContent>
            <NetWorthChart data={dailySnapshotsData} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
