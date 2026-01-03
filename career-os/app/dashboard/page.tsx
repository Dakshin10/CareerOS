"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy, BookOpen, Target, Activity } from "lucide-react";
import Link from "next/link";

import { useState, useEffect } from "react";

export default function DashboardPage() {
    const [role, setRole] = useState("Learner");
    const [level, setLevel] = useState("NSQF Level 2");
    const [progress, setProgress] = useState(0);
    const [mounted, setMounted] = useState(false);

    const [jobs, setJobs] = useState<any[]>([]);

    useEffect(() => {
        setMounted(true);
        // Hydrate from local storage
        const storedRole = localStorage.getItem("careerTargetRole");
        const storedRoadmap = localStorage.getItem("careerRoadmap");

        if (storedRole) {
            setRole(storedRole);
            // Fetch dynamic jobs for dashboard
            fetch('/api/agents/opportunity-scout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    profile: { targetRole: storedRole },
                    skills: ["Verified Basics"]
                })
            })
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) setJobs(data);
                })
                .catch(err => console.error("Dashboard job fetch failed", err));
        }

        if (storedRoadmap) {
            try {
                const roadmap = JSON.parse(storedRoadmap);
                // Calculate level based on last completed node
                const completedNodes = roadmap.filter((n: any) => n.status === 'completed');
                const lastCompleted = completedNodes[completedNodes.length - 1];

                if (lastCompleted) {
                    setLevel(lastCompleted.level || "NSQF Level 2");
                }

                // Calculate progress
                const total = roadmap.length;
                const done = completedNodes.length;
                setProgress(Math.round((done / total) * 100));

            } catch (e) {
                console.error("Error parsing roadmap for dashboard", e);
            }
        }
    }, []);

    if (!mounted) return <div className="p-8">Loading dashboard...</div>;

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Welcome back, Aditya! 👋</h1>
                    <p className="text-muted-foreground">
                        You are on track to become a <span className="font-semibold text-primary">{role}</span> ({level}).
                    </p>
                </div>
                <Button asChild>
                    <Link href="/learning">Continue Learning <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Current Level</CardTitle>
                        <Trophy className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{level}</div>
                        <p className="text-xs text-muted-foreground">Based on verified skills</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Skills Verified</CardTitle>
                        <Target className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">8/12</div>
                        <Progress value={66} className="h-2 mt-2" />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Opportunities Matched</CardTitle>
                        <Activity className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">15</div>
                        <p className="text-xs text-muted-foreground">3 new today</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Study Hours</CardTitle>
                        <BookOpen className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">24.5h</div>
                        <p className="text-xs text-muted-foreground">This week</p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Areas */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">

                {/* Recent Activity / Roadmap Preview */}
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Current Objective</CardTitle>
                        <CardDescription>Master skills for {role}</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        {/* Placeholder for a chart or list */}
                        <div className="h-[200px] flex items-center justify-center bg-muted/20 rounded-md border border-dashed">
                            <p className="text-muted-foreground">Learning Activity Chart</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Recommended Opportunities */}
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Top Opportunities</CardTitle>
                        <CardDescription>Based on your recent verified skills.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {jobs.length > 0 ? (
                                jobs.slice(0, 3).map((job, i) => (
                                    <div key={i} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium leading-none">{job.title}</p>
                                            <p className="text-xs text-muted-foreground">{job.company} • {job.match_score || job.match || 90}% Match</p>
                                        </div>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/resume/builder?jobId=${job.id}`}>View</Link>
                                        </Button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-muted-foreground">Scouting best roles for you...</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
