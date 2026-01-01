"use client";

import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface DashboardStatsCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string; // e.g. "+12%"
    colorClass?: string;
}

export function DashboardStatsCard({ label, value, icon: Icon, trend, colorClass = "text-primary" }: DashboardStatsCardProps) {
    return (
        <Card className="shadow-none border bg-card/50">
            <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-full bg-primary/10 ${colorClass}`}>
                    <Icon className="w-5 h-5 opacity-90" />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-bold">{value}</h3>
                        {trend && <span className="text-xs text-green-600 font-medium">{trend}</span>}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
