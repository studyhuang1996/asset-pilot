import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Database, Server, Palette } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            {/* 页面标题 */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">设置</h1>
                <p className="text-slate-400 mt-1">管理应用配置</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* 数据库连接 */}
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Database className="h-5 w-5 text-blue-400" />
                            <CardTitle>数据库连接</CardTitle>
                        </div>
                        <CardDescription className="text-slate-400">
                            配置 Supabase 数据库连接
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400">连接状态</span>
                            <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                                使用 Mock 数据
                            </Badge>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="db-url">DATABASE_URL</Label>
                            <Input
                                id="db-url"
                                type="password"
                                placeholder="postgresql://..."
                                className="bg-slate-900 border-slate-600"
                                disabled
                            />
                            <p className="text-xs text-slate-500">
                                请在 .env.local 文件中配置数据库连接字符串
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* 系统信息 */}
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Server className="h-5 w-5 text-green-400" />
                            <CardTitle>系统信息</CardTitle>
                        </div>
                        <CardDescription className="text-slate-400">
                            当前应用版本和配置
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400">应用版本</span>
                            <span className="text-sm font-mono">v0.1.0-mvp</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400">框架</span>
                            <span className="text-sm font-mono">Next.js 16</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400">数据库</span>
                            <span className="text-sm font-mono">Supabase (PostgreSQL)</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400">ORM</span>
                            <span className="text-sm font-mono">Drizzle</span>
                        </div>
                    </CardContent>
                </Card>

                {/* 主题设置 */}
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Palette className="h-5 w-5 text-purple-400" />
                            <CardTitle>外观</CardTitle>
                        </div>
                        <CardDescription className="text-slate-400">
                            自定义应用外观
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400">当前主题</span>
                            <Badge className="bg-slate-700 text-slate-300">深色模式</Badge>
                        </div>
                        <p className="text-xs text-slate-500">
                            更多主题选项即将推出
                        </p>
                    </CardContent>
                </Card>

                {/* 关于 */}
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                        <CardTitle>关于 AssetPilot</CardTitle>
                        <CardDescription className="text-slate-400">
                            个人资产决策支持系统
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-sm text-slate-300">
                            AssetPilot 是一个帮助您管理个人资产、追踪投资收益、制定理财决策的工具。
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="bg-slate-700">双轨记账</Badge>
                            <Badge variant="secondary" className="bg-slate-700">投资追踪</Badge>
                            <Badge variant="secondary" className="bg-slate-700">净值分析</Badge>
                            <Badge variant="secondary" className="bg-slate-700">策略再平衡</Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
