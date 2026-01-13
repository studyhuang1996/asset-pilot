'use client';

import { useState, useRef } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { importFundHoldings } from '@/actions/import';
import { useRouter } from 'next/navigation';
import { Loader2, Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import type { Account } from '@/db/schema';

interface ImportDialogProps {
    children: React.ReactNode;
    accountId: number;
    accounts: Account[];
}

export function ImportDialog({ children, accountId, accounts }: ImportDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [csvContent, setCsvContent] = useState('');
    const [selectedAccountId, setSelectedAccountId] = useState(accountId);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            setCsvContent(content);
        };
        reader.readAsText(file, 'utf-8');
    };

    const handleImport = async () => {
        if (!csvContent.trim()) {
            setResult({ success: false, message: '请输入或上传 CSV 内容' });
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const res = await importFundHoldings(csvContent, selectedAccountId);
            if (res.success && res.data) {
                setResult({
                    success: true,
                    message: `导入成功！新增 ${res.data.imported} 条，更新 ${res.data.updated} 条，共 ${res.data.total} 条记录`,
                });
                router.refresh();
            } else {
                setResult({ success: false, message: res.error || '导入失败' });
            }
        } catch (error) {
            console.error('导入失败:', error);
            setResult({ success: false, message: '导入失败，请检查网络' });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setOpen(false);
        setCsvContent('');
        setResult(null);
    };

    const selectedAccount = accounts.find(a => a.id === selectedAccountId);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="bg-slate-800 border-slate-700 text-white sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>导入基金持仓</DialogTitle>
                    <DialogDescription className="text-slate-400">
                        导入到账户：{selectedAccount?.name}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* 账户选择 */}
                    <div>
                        <label className="text-sm text-slate-400 mb-2 block">选择归属账户</label>
                        <Select
                            value={selectedAccountId.toString()}
                            onValueChange={(v) => setSelectedAccountId(parseInt(v))}
                        >
                            <SelectTrigger className="bg-slate-900 border-slate-600">
                                <SelectValue placeholder="选择账户" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                                {accounts.map((account) => (
                                    <SelectItem
                                        key={account.id}
                                        value={account.id.toString()}
                                        className="text-white hover:bg-slate-700"
                                    >
                                        {account.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 文件上传 */}
                    <div>
                        <input
                            type="file"
                            accept=".csv"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            className="hidden"
                        />
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
                        >
                            <Upload className="mr-2 h-4 w-4" />
                            选择 CSV 文件
                        </Button>
                    </div>

                    {/* CSV 内容 */}
                    <div>
                        <label className="text-sm text-slate-400 mb-2 block">
                            或直接粘贴 CSV 内容：
                        </label>
                        <Textarea
                            value={csvContent}
                            onChange={(e) => setCsvContent(e.target.value)}
                            placeholder={`基金名称,基金代码,当前持有金额(元),我的操作建议,板块分类,状态标签
华泰柏瑞红利低波ETF联接C,005125,1632.2,核心加仓,防守-红利,1-核心主力`}
                            className="bg-slate-900 border-slate-600 text-white h-40 font-mono text-sm"
                        />
                    </div>

                    {/* 格式说明 */}
                    <div className="bg-slate-900 rounded-lg p-3 text-sm">
                        <div className="flex items-center gap-2 text-slate-400 mb-2">
                            <FileText className="h-4 w-4" />
                            <span>CSV 格式说明</span>
                        </div>
                        <p className="text-slate-500 text-xs">
                            必填列：基金名称、基金代码、当前持有金额(元)<br />
                            可选列：我的操作建议、板块分类、状态标签
                        </p>
                    </div>

                    {/* 结果提示 */}
                    {result && (
                        <div className={`flex items-center gap-2 p-3 rounded-lg ${result.success ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}>
                            {result.success ? (
                                <CheckCircle className="h-4 w-4" />
                            ) : (
                                <AlertCircle className="h-4 w-4" />
                            )}
                            <span className="text-sm">{result.message}</span>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                        关闭
                    </Button>
                    <Button
                        type="button"
                        onClick={handleImport}
                        disabled={loading || !csvContent.trim()}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        开始导入
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
