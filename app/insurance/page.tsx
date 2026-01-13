import { getInsurancePolicies, getInsuranceSummary } from '@/actions/insurance';
import { insuranceTypeLabels, policyStatusLabels, insuranceTypeColors, policyStatusColors } from '@/lib/validations/insurance';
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
import { Plus, Shield, AlertTriangle, Clock } from 'lucide-react';
import { InsuranceDialog } from '@/components/insurance-dialog';

export default async function InsurancePage() {
    const [policies, summary] = await Promise.all([
        getInsurancePolicies(),
        getInsuranceSummary(),
    ]);

    const formatCurrency = (value: string | number) => {
        const num = typeof value === 'string' ? parseFloat(value) : value;
        return new Intl.NumberFormat('zh-CN', {
            style: 'currency',
            currency: 'CNY',
            minimumFractionDigits: 0,
        }).format(num);
    };

    const getTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            MEDICAL: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            ACCIDENT: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
            CRITICAL: 'bg-red-500/20 text-red-400 border-red-500/30',
            LIFE: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
            ANNUITY: 'bg-green-500/20 text-green-400 border-green-500/30',
            CAR: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
        };
        return colors[type] || 'bg-slate-500/20 text-slate-400';
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            ACTIVE: 'bg-green-500/20 text-green-400 border-green-500/30',
            CANCELLED: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
            PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        };
        return colors[status] || 'bg-slate-500/20 text-slate-400';
    };

    return (
        <div className="space-y-6">
            {/* 页面标题 */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">保险管理</h1>
                    <p className="text-slate-400 mt-1">管理家庭保险保单</p>
                </div>
                <InsuranceDialog>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="mr-2 h-4 w-4" />
                        新增保单
                    </Button>
                </InsuranceDialog>
            </div>

            {/* 汇总卡片 */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <Shield className="h-4 w-4" />
                            保障中
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">{summary.activeCount} 份</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">年度保费</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summary.annualPremiumTotal)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">累计已缴</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-400">{formatCurrency(summary.totalPaid)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400 flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            30天内待缴
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${summary.pendingPayment > 0 ? 'text-yellow-500' : 'text-slate-400'}`}>
                            {summary.pendingPayment} 份
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* 保单列表 */}
            <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                    <CardTitle>保单列表</CardTitle>
                    <CardDescription className="text-slate-400">
                        共 {policies.length} 份保单
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {policies.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                            <Shield className="h-12 w-12 mb-4" />
                            <p>暂无保单</p>
                            <p className="text-sm mt-1">点击"新增保单"按钮录入保险信息</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="border-slate-700 hover:bg-slate-700/50">
                                    <TableHead className="text-slate-400">产品名称</TableHead>
                                    <TableHead className="text-slate-400">类型</TableHead>
                                    <TableHead className="text-slate-400">被保人</TableHead>
                                    <TableHead className="text-slate-400 text-right">保额</TableHead>
                                    <TableHead className="text-slate-400 text-right">年缴保费</TableHead>
                                    <TableHead className="text-slate-400">下期缴费</TableHead>
                                    <TableHead className="text-slate-400">状态</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {policies.map((policy) => {
                                    const isUrgent = policy.daysToPayment !== null && policy.daysToPayment <= 7 && policy.daysToPayment >= 0;
                                    const isWarning = policy.daysToPayment !== null && policy.daysToPayment <= 30 && policy.daysToPayment > 7;

                                    return (
                                        <TableRow key={policy.id} className="border-slate-700 hover:bg-slate-700/30">
                                            <TableCell className="font-medium">
                                                <div>{policy.name}</div>
                                                {policy.source && (
                                                    <div className="text-xs text-slate-500">{policy.source}</div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getTypeColor(policy.type)}>
                                                    {policy.typeLabel}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-slate-300">{policy.insured || '-'}</TableCell>
                                            <TableCell className="text-right font-mono">
                                                {policy.coverage ? formatCurrency(policy.coverage) : '-'}
                                            </TableCell>
                                            <TableCell className="text-right font-mono text-green-400">
                                                {formatCurrency(policy.annualPremium)}
                                            </TableCell>
                                            <TableCell>
                                                {policy.nextPaymentDate ? (
                                                    <div className={`flex items-center gap-1 ${isUrgent ? 'text-red-400' : isWarning ? 'text-yellow-400' : 'text-slate-300'}`}>
                                                        {(isUrgent || isWarning) && <AlertTriangle className="h-3 w-3" />}
                                                        <span>{policy.nextPaymentDate}</span>
                                                        {policy.daysToPayment !== null && policy.daysToPayment >= 0 && (
                                                            <span className="text-xs">({policy.daysToPayment}天)</span>
                                                        )}
                                                    </div>
                                                ) : '-'}
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getStatusColor(policy.status)}>
                                                    {policy.statusLabel}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
