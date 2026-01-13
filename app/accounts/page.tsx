import { getAccounts } from '@/actions/accounts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import { Plus } from 'lucide-react';
import { accountTypeLabels } from '@/lib/validations/account';
import { AccountDialog } from '@/components/account-dialog';
import { AccountActions } from '@/components/account-actions';

export default async function AccountsPage() {
    const accounts = await getAccounts();

    const formatCurrency = (value: string | number) => {
        const num = typeof value === 'string' ? parseFloat(value) : value;
        return new Intl.NumberFormat('zh-CN', {
            style: 'currency',
            currency: 'CNY',
            minimumFractionDigits: 2,
        }).format(num);
    };

    const getTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            CASH: 'bg-green-500/20 text-green-400 border-green-500/30',
            STOCK: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            ALIPAY: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
            WECHAT: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
            LIABILITY: 'bg-red-500/20 text-red-400 border-red-500/30',
        };
        return colors[type] || 'bg-slate-500/20 text-slate-400';
    };

    // 计算总资产和总负债
    const totalAssets = accounts
        .filter(a => a.type !== 'LIABILITY')
        .reduce((sum, a) => sum + parseFloat(a.balance), 0);

    const totalLiabilities = accounts
        .filter(a => a.type === 'LIABILITY')
        .reduce((sum, a) => sum + Math.abs(parseFloat(a.balance)), 0);

    return (
        <div className="space-y-6">
            {/* 页面标题 */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">账户管理</h1>
                    <p className="text-slate-400 mt-1">管理您的资金账户</p>
                </div>
                <AccountDialog>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="mr-2 h-4 w-4" />
                        新增账户
                    </Button>
                </AccountDialog>
            </div>

            {/* 账户汇总卡片 */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">总资产</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">{formatCurrency(totalAssets)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">总负债</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-500">{formatCurrency(totalLiabilities)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">净资产</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-400">{formatCurrency(totalAssets - totalLiabilities)}</div>
                    </CardContent>
                </Card>
            </div>

            {/* 账户列表 */}
            <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                    <CardTitle>账户列表</CardTitle>
                    <CardDescription className="text-slate-400">
                        共 {accounts.length} 个账户
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="border-slate-700 hover:bg-slate-700/50">
                                <TableHead className="text-slate-400">账户名称</TableHead>
                                <TableHead className="text-slate-400">类型</TableHead>
                                <TableHead className="text-slate-400 text-right">余额</TableHead>
                                <TableHead className="text-slate-400">创建时间</TableHead>
                                <TableHead className="text-slate-400 text-right">操作</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {accounts.map((account) => (
                                <TableRow key={account.id} className="border-slate-700 hover:bg-slate-700/30">
                                    <TableCell className="font-medium">{account.name}</TableCell>
                                    <TableCell>
                                        <Badge className={getTypeColor(account.type)}>
                                            {accountTypeLabels[account.type as keyof typeof accountTypeLabels]}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className={`text-right font-mono ${parseFloat(account.balance) < 0 ? 'text-red-400' : 'text-green-400'}`}>
                                        {formatCurrency(account.balance)}
                                    </TableCell>
                                    <TableCell className="text-slate-400">
                                        {account.createdAt?.toLocaleDateString('zh-CN')}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <AccountActions accountId={account.id} accountName={account.name} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
