"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"

// Use chart colors from CSS variables - these match the oklch chart colors in globals.css
const CHART_COLORS = [
    'oklch(0.646 0.222 41.116)',   // Chart 1 - Orange/Red
    'oklch(0.6 0.118 184.704)',    // Chart 2 - Teal
    'oklch(0.398 0.07 227.392)',   // Chart 3 - Blue
    'oklch(0.828 0.189 84.429)',   // Chart 4 - Yellow
    'oklch(0.769 0.188 70.08)',    // Chart 5 - Orange
];

export function FileBreakdown({ breakdown }: { breakdown: { name: string; value: number }[] }) {
    return (
        <Card className="bg-card border-border text-card-foreground">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">File Type Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={breakdown}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                        >
                            {breakdown.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px' }}
                            itemStyle={{ color: 'var(--foreground)' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

