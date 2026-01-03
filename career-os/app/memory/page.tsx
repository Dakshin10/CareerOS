"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Circle, CheckCircle2, Trophy, Briefcase, FileText } from "lucide-react";

const MEMORY_LOG = [
    { id: 1, type: "milestone", title: "Achieved NSQF Level 3", date: "Oct 24, 2023", icon: Trophy, color: "text-amber-500" },
    { id: 2, type: "skill", title: "Verified Skill: React.js", date: "Oct 22, 2023", icon: CheckCircle2, color: "text-green-500" },
    { id: 3, type: "application", title: "Applied to Swiggy Frontend Intern", date: "Oct 20, 2023", icon: Briefcase, color: "text-blue-500" },
    { id: 4, type: "resume", title: "Generated ATS Resume for JSearch", date: "Oct 18, 2023", icon: FileText, color: "text-purple-500" },
    { id: 5, type: "milestone", title: "Started CareerOS Journey", date: "Oct 15, 2023", icon: Circle, color: "text-gray-500" },
];

export default function MemoryPage() {
    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Memory</h1>
                <p className="text-muted-foreground">A persistent timeline of your career journey, achievements, and decisions.</p>
            </div>

            <div className="relative border-l border-muted ml-4 space-y-12 pb-10">
                {MEMORY_LOG.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div key={item.id} className="relative pl-8">
                            <span className={`absolute -left-3 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-background ring-4 ring-background ${item.color}`}>
                                <Icon className="h-4 w-4" />
                            </span>
                            <div className="flex flex-col gap-1">
                                <span className="text-sm text-muted-foreground font-mono">{item.date}</span>
                                <h3 className="text-lg font-semibold">{item.title}</h3>
                                <div className="mt-2">
                                    <Badge variant="outline" className="capitalize">{item.type}</Badge>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
