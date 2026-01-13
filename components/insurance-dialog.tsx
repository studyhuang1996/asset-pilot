'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { createInsurancePolicy } from '@/actions/insurance';
import { insuranceTypeLabels } from '@/lib/validations/insurance';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

const insuranceSchema = z.object({
    name: z.string().min(1, '请输入产品名称'),
    type: z.enum(['MEDICAL', 'ACCIDENT', 'CRITICAL', 'LIFE', 'ANNUITY', 'CAR']),
    source: z.string().optional(),
    insured: z.string().optional(),
    coverage: z.string().optional(),
    annualPremium: z.string().min(1, '请输入年缴保费'),
    nextPaymentDate: z.string().optional(),
    paymentYears: z.string().optional(),
    paidYears: z.string().optional(),
    claimContact: z.string().optional(),
    remark: z.string().optional(),
});

interface InsuranceDialogProps {
    children: React.ReactNode;
}

export function InsuranceDialog({ children }: InsuranceDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const form = useForm({
        resolver: zodResolver(insuranceSchema),
        defaultValues: {
            name: '',
            type: 'MEDICAL' as const,
            source: '',
            insured: '',
            coverage: '',
            annualPremium: '',
            nextPaymentDate: '',
            paymentYears: '',
            paidYears: '',
            claimContact: '',
            remark: '',
        },
    });

    async function onSubmit(data: z.infer<typeof insuranceSchema>) {
        setLoading(true);
        try {
            const result = await createInsurancePolicy({
                ...data,
                paymentYears: data.paymentYears ? parseInt(data.paymentYears) : undefined,
                paidYears: data.paidYears ? parseInt(data.paidYears) : undefined,
            });
            if (result.success) {
                setOpen(false);
                form.reset();
                router.refresh();
            }
        } catch (error) {
            console.error('创建保单失败:', error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="bg-slate-800 border-slate-700 text-white sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>新增保单</DialogTitle>
                    <DialogDescription className="text-slate-400">
                        录入保险保单信息
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            {/* 产品名称 */}
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem className="col-span-2">
                                        <FormLabel>产品名称 *</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="如：好医保长期医疗-mother"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 保障类型 */}
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>保障类型 *</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger className="bg-slate-900 border-slate-600">
                                                    <SelectValue placeholder="选择类型" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent className="bg-slate-800 border-slate-700">
                                                {Object.entries(insuranceTypeLabels).map(([value, label]) => (
                                                    <SelectItem key={value} value={value} className="text-white hover:bg-slate-700">
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 来源 */}
                            <FormField
                                control={form.control}
                                name="source"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>来源渠道</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="如：支付宝"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 被保人 */}
                            <FormField
                                control={form.control}
                                name="insured"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>被保人</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="如：母亲"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 保额 */}
                            <FormField
                                control={form.control}
                                name="coverage"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>保额</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="如：500000"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 年缴保费 */}
                            <FormField
                                control={form.control}
                                name="annualPremium"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>年缴保费 *</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="如：4500"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 下期缴费日 */}
                            <FormField
                                control={form.control}
                                name="nextPaymentDate"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>下期缴费日</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="date"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 缴纳年限 */}
                            <FormField
                                control={form.control}
                                name="paymentYears"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>缴纳年限</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="如：20"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 已缴年限 */}
                            <FormField
                                control={form.control}
                                name="paidYears"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>已缴年限</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="如：3"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 索赔联系 */}
                            <FormField
                                control={form.control}
                                name="claimContact"
                                render={({ field }) => (
                                    <FormItem className="col-span-2">
                                        <FormLabel>索赔联系方式</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="如：400-xxx-xxxx 或 支付宝理赔"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* 备注 */}
                            <FormField
                                control={form.control}
                                name="remark"
                                render={({ field }) => (
                                    <FormItem className="col-span-2">
                                        <FormLabel>备注</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="其他信息..."
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                                className="border-slate-600 text-slate-300 hover:bg-slate-700"
                            >
                                取消
                            </Button>
                            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                创建
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
