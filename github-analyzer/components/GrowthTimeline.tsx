"use client"

import { GrowthAnalysis } from "@/lib/timeline"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Activity, Bug, CheckCircle2, Flag, TrendingUp, Zap } from "lucide-react"

export function GrowthTimeline({ analysis }: { analysis: GrowthAnalysis }) {
    if (!analysis.timeline.length) return null;

    return (
        <Card className="glass-card border-none text-white overflow-hidden">
            <CardHeader className="bg-black/20 border-b border-white/5 pb-4">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <Activity className="h-6 w-6 text-blue-400" />
                            Growth Timeline & Analysis
                        </CardTitle>
                        <p className="text-sm text-gray-400 mt-1">
                            Analyzed {analysis.totalCommits} commits over {analysis.timeline.length} weeks
                        </p>
                    </div>

                    {/* Growth Score Badge */}
                    <div className="flex flex-col items-end">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400 uppercase tracking-wider font-semibold">Growth Score</span>
                            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-lg px-3 py-1">
                                {analysis.growthScore}%
                            </Badge>
                        </div>
                        <span className="text-xs text-gray-500 italic mt-1">
                            Based on consistency, bug fixes & tests
                        </span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-6 space-y-8">

                {/* 1. CHART */}
                <div className="h-[250px] w-full bg-black/20 rounded-lg p-4 border border-white/5">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analysis.timeline}>
                            <defs>
                                <linearGradient id="colorCommits" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                            <XAxis dataKey="week" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Area type="monotone" dataKey="commits" stroke="#60a5fa" strokeWidth={3} fillOpacity={1} fill="url(#colorCommits)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* 2. MILESTONES */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-gray-200 flex items-center gap-2">
                            <Flag className="h-4 w-4 text-yellow-400" /> Learning Milestones
                        </h3>
                        <div className="relative border-l border-white/10 ml-2 space-y-6 pl-6 py-2">
                            {analysis.milestones.map((m, i) => (
                                <div key={i} className="relative">
                                    <div className="absolute -left-[29px] top-1 h-3 w-3 rounded-full bg-yellow-500 ring-4 ring-black" />
                                    <div className="flex flex-col">
                                        <span className="text-xs text-gray-500 uppercase font-mono">{m.date}</span>
                                        <span className="text-gray-200 font-medium">{m.title}</span>
                                        <span className="text-sm text-gray-500">{m.description}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 3. BUG PATTERNS */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-gray-200 flex items-center gap-2">
                            <Bug className="h-4 w-4 text-red-400" /> Bug Patterns (Actionable Insights)
                        </h3>
                        {analysis.bugPatterns.length > 0 ? (
                            <div className="space-y-3">
                                {analysis.bugPatterns.map((bg, i) => (
                                    <div key={i} className="bg-red-500/5 border border-red-500/10 rounded-lg p-3">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-gray-300 font-medium">{bg.type}</span>
                                            <Badge variant="outline" className="border-red-500/30 text-red-400 text-xs">
                                                {bg.count} occurrences
                                            </Badge>
                                        </div>
                                        <div className="text-xs text-gray-500 mb-2">
                                            {bg.description}
                                        </div>
                                        <div className="bg-black/40 p-2 rounded text-xs font-mono text-green-300 flex items-center gap-2">
                                            <Zap className="h-3 w-3 text-yellow-500" />
                                            Fix: {bg.fixPattern}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-[200px] text-center bg-emerald-500/5 rounded-lg border border-emerald-500/10 p-4">
                                <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2" />
                                <span className="text-gray-300 font-medium">No Major Bug Patterns detected!</span>
                                <span className="text-sm text-gray-500 mt-1">Great job keeping your commits clean and descriptive.</span>
                            </div>
                        )}
                    </div>
                </div>

            </CardContent>
        </Card>
    )
}
