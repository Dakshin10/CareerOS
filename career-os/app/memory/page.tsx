"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Circle, CheckCircle2, Trophy, Briefcase, FileText, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MemoryItem {
    id: string;
    type: "milestone" | "skill" | "application" | "resume";
    title: string;
    date: string;
    icon: any;
    color: string;
}

export default function MemoryPage() {
    const [memories, setMemories] = useState<MemoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadMemories = () => {
            const data: MemoryItem[] = [];

            // Helper for consistent date formatting
            const formatDate = (isoString?: string) => {
                const date = isoString && !isNaN(Date.parse(isoString)) ? new Date(isoString) : new Date();
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            };

            // 1. Journey Start
            const startStr = localStorage.getItem("careerWrapper_startedAt"); // Assuming this might be set
            if (startStr) {
                data.push({
                    id: "start",
                    type: "milestone",
                    title: "Started CareerOS Journey",
                    date: formatDate(startStr),
                    icon: Circle,
                    color: "text-gray-500"
                });
            } else if (localStorage.getItem("careerTargetRole")) {
                // Fallback if role is set but no explicit start time
                data.push({
                    id: "start-implicit",
                    type: "milestone",
                    title: "Initialized Career Profile",
                    date: formatDate(), // Default to Today
                    icon: Circle,
                    color: "text-gray-500"
                });
            }

            // 2. Roadmap Milestones (Completed Levels)
            const roadmapStr = localStorage.getItem("careerRoadmap");
            if (roadmapStr) {
                try {
                    const nodes = JSON.parse(roadmapStr);
                    nodes.forEach((n: any) => {
                        const d = n.data || n;
                        if (d.status === 'completed' && d.level) {
                            data.push({
                                id: `milestone-${n.id}`,
                                type: "milestone",
                                title: `Achieved ${d.level}`,
                                date: formatDate(d.completedAt),
                                icon: Trophy,
                                color: "text-amber-500"
                            });
                        }
                    });
                } catch (e) {
                    console.error("Failed to parse roadmap for memory", e);
                }
            }

            // 3. Verified Skills (Projects)
            let role = localStorage.getItem("careerTargetRole");
            if (!role) role = localStorage.getItem("profile_role");

            // Fallback: Infer from Roadmap if exists
            if (!role && roadmapStr) {
                try {
                    const nodes = JSON.parse(roadmapStr);
                    if (nodes.length > 0 && nodes[0].title) {
                        role = nodes[0].title.replace(" Foundations", "").trim();
                    }
                } catch (e) { console.error("Error parsing roadmap for role inference", e); }
            }

            if (role) {
                const projectsStr = localStorage.getItem(`skillDemos_${role}`);
                if (projectsStr) {
                    try {
                        const projects = JSON.parse(projectsStr);
                        projects.forEach((p: any, idx: number) => {
                            if (p.status === 'verified') {
                                data.push({
                                    id: `project-${idx}`,
                                    type: "skill",
                                    title: `Verified Skill: ${p.title}`,
                                    date: formatDate(p.completedAt),
                                    icon: CheckCircle2,
                                    color: "text-green-500"
                                });
                            }
                        });
                    } catch (e) {
                        console.error("Failed to parse projects for memory", e);
                    }
                }
            }

            // sort (if we had real dates, for now assume 'Recently' puts them top, or we just rely on push order?)
            // A simple reverse to show newest first if we pushed chronologically?
            // Since we're reading separate lists, we should ideally sort by valid dates.
            // For MVP without strict timestamping everywhere, let's just reverse distinct blocks or keep as is?
            // Let's rely on the order pushed for now, but reverse generally to show milestones at bottom? 
            // Actually, "Journey Started" should be at bottom. Milestones/Skills on top.
            // So we can reverse the aggregated array if we appended chronologically.

            setMemories(data); // Display as found. User wants to see what exists.
            setLoading(false);
        };

        loadMemories();
    }, []);

    if (loading) {
        return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;
    }

    if (memories.length === 0) {
        return (
            <div className="p-8 max-w-4xl mx-auto space-y-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
                <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Sparkles className="w-10 h-10 text-muted-foreground" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight">Your Memory is Empty</h1>
                <p className="text-muted-foreground max-w-md">
                    Start your journey by generating a roadmap or completing a skill demo. Your achievements will be recorded here automatically.
                </p>
                <Button asChild>
                    <a href="/pathway">Generate Roadmap</a>
                </Button>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Memory</h1>
                <p className="text-muted-foreground">A persistent timeline of your career journey, achievements, and decisions.</p>
            </div>

            <div className="relative border-l border-muted ml-4 space-y-12 pb-10">
                {memories.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div key={item.id} className="relative pl-8 animate-in fade-in slide-in-from-bottom-2">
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
