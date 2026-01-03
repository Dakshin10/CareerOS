"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy, BookOpen, Target, Activity, CheckCircle, TrendingUp, Lock } from "lucide-react";
import Link from "next/link";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell, YAxis } from 'recharts';

import { useState, useEffect } from "react";

export default function DashboardPage() {
    const [name, setName] = useState("Learner"); // Default if no profile
    const [role, setRole] = useState("Learner");
    const [level, setLevel] = useState("-");

    // Stats State
    const [verifiedSkills, setVerifiedSkills] = useState(0);
    const [totalSkills, setTotalSkills] = useState(0);
    const [studyHours, setStudyHours] = useState(0);
    const [mounted, setMounted] = useState(false);
    const [activityData, setActivityData] = useState<any[]>([]);

    const [jobs, setJobs] = useState<any[]>([]);

    useEffect(() => {
        setMounted(true);

        // Hydrate Activity Data for Chart
        const logs = JSON.parse(localStorage.getItem("learningActivity") || "[]");
        // Filter logs to match the current role (or show all if no role stored yet)
        // This prevents data from previous career paths appearing in the new path's graph
        const currentRole = localStorage.getItem("careerTargetRole");
        const filteredLogs = currentRole ? logs.filter((l: any) => l.role === currentRole) : logs;

        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split('T')[0];
        });

        const chartData = last7Days.map((date: string) => {
            const dayLogs = filteredLogs.filter((l: any) => l.date === date);
            const totalMinutes = dayLogs.reduce((acc: number, curr: any) => acc + (curr.duration || 0), 0);
            return {
                date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
                fullDate: date,
                minutes: totalMinutes,
                hours: Math.round((totalMinutes / 60) * 10) / 10
            };
        });
        setActivityData(chartData);

        // 1. Hydrate User Identity
        const storedProfile = localStorage.getItem("userProfile");
        if (storedProfile) {
            try {
                const p = JSON.parse(storedProfile);
                if (p.name) setName(p.name);
            } catch (e) { }
        }

        // 2. Hydrate Role & Progress
        const storedRole = localStorage.getItem("careerTargetRole");
        const storedRoadmap = localStorage.getItem("careerRoadmap");
        const storedCompleted = localStorage.getItem("completedLessons");

        if (storedRole) {
            setRole(storedRole);
            fetchOpportunities(storedRole);
        }

        let completedCount = 0;
        if (storedCompleted) {
            try {
                const c = JSON.parse(storedCompleted);
                // Filter completions to only include current role
                // Key format: `${role}_${moduleId}_${lessonIndex}`
                const currentRole = storedRole || "";
                const roleSpecific = c.filter((id: string) => id.startsWith(`${currentRole}_`));
                completedCount = roleSpecific.length;

                setVerifiedSkills(completedCount);
                // Estimate: 45 mins per lesson/skill
                setStudyHours(Math.round(completedCount * 0.75 * 10) / 10);
            } catch (e) { }
        }

        if (storedRoadmap) {
            try {
                const roadmap = JSON.parse(storedRoadmap);

                // Calculate level
                // Calculate level
                const completedNodes = roadmap.filter((n: any) => n.status === 'completed');
                const lastCompleted = completedNodes[completedNodes.length - 1];

                if (lastCompleted) {
                    setLevel(lastCompleted.level || "NSQF Level 2");
                } else if (roadmap.length > 0) {
                    setLevel("NSQF Level 2");
                }

                // Calculate Total Expected Skills (Approx 4 topics per module)
                let totalTopics = 0;
                roadmap.forEach((node: any) => {
                    if (node.topics && Array.isArray(node.topics)) {
                        totalTopics += node.topics.length;
                    } else {
                        totalTopics += 4; // Fallback estimate
                    }
                });
                setTotalSkills(totalTopics > 0 ? totalTopics : 20);

            } catch (e) {
                console.error("Error parsing roadmap for dashboard", e);
            }
        }
    }, []);

    const fetchOpportunities = (role: string) => {
        fetch('/api/agents/opportunity-scout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                profile: { targetRole: role },
                skills: ["Verified Basics"]
            })
        })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setJobs(data);
            })
            .catch(err => console.error("Dashboard job fetch failed", err));
    };

    if (!mounted) return <div className="p-8 text-center animate-pulse text-muted-foreground">Loading specific dashboard data...</div>;

    const skillProgress = totalSkills > 0 ? Math.round((verifiedSkills / totalSkills) * 100) : 0;

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Welcome back, {name}! 👋</h1>
                    <p className="text-muted-foreground mt-1">
                        You are on track to become a <span className="font-semibold text-primary">{role}</span> ({level}).
                    </p>
                </div>
                <Button asChild className="gap-2 shadow-lg hover:shadow-primary/20 transition-all">
                    <Link href="/learning">Continue Learning <ArrowRight className="h-4 w-4" /></Link>
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="hover:border-primary/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Current Level</CardTitle>
                        <Trophy className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{level}</div>
                        <p className="text-xs text-muted-foreground">Based on verified skills</p>
                    </CardContent>
                </Card>

                <Card className="hover:border-primary/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Skills Verified</CardTitle>
                        <Target className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalSkills > 0 ? `${verifiedSkills} / ${totalSkills}` : "-"}</div>
                        <Progress value={skillProgress} className="h-2 mt-2" />
                        <p className="text-xs text-muted-foreground mt-1">{skillProgress}% of roadmap completed</p>
                    </CardContent>
                </Card>

                <Card className="hover:border-primary/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Opportunities Matched</CardTitle>
                        <Activity className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{(level.includes("Level 2") || level === "-") ? 0 : jobs.length}</div>
                        <p className="text-xs text-muted-foreground">Updated in real-time</p>
                    </CardContent>
                </Card>

                <Card className="hover:border-primary/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Study Hours</CardTitle>
                        <BookOpen className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{studyHours}h</div>
                        <p className="text-xs text-muted-foreground">Based on completed lessons</p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Areas */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">

                {/* Main Action & Chart */}
                <Card className="col-span-4 flex flex-col">
                    <CardHeader>
                        <CardTitle>Current Objective</CardTitle>
                        <CardDescription>Master core competencies for {role}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[250px] flex gap-6">
                        {/* Dynamic "Why This Matters" or Activity */}
                        <div className="h-[250px] w-full bg-muted/5 rounded-lg border p-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={activityData}>
                                    <XAxis
                                        dataKey="date"
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-popover border rounded-lg p-3 shadow-xl text-xs ring-1 ring-white/10">
                                                        <span className="font-bold block mb-1">{data.fullDate}</span>
                                                        <div className="text-primary font-mono text-sm">
                                                            {data.hours} hrs <span className="text-muted-foreground text-[10px]">({data.minutes}m)</span>
                                                        </div>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
                                        {activityData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.minutes > 0 ? "hsl(var(--primary))" : "hsl(var(--muted))"} opacity={entry.minutes > 0 ? 1 : 0.3} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Recommended Opportunities */}
                <Card className="col-span-3 flex flex-col">
                    <CardHeader>
                        <CardTitle>Top Opportunities</CardTitle>
                        <CardDescription>Live jobs matching your verified skills.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-auto max-h-[300px] pr-2">
                        <div className="space-y-4">
                            {(level.includes("Level 2") || level === "-") ? (
                                <div className="flex flex-col items-center justify-center h-full space-y-3 text-muted-foreground py-10 opacity-80">
                                    <div className="bg-muted p-3 rounded-full">
                                        <Lock className="h-6 w-6 text-muted-foreground" />
                                    </div>
                                    <div className="text-center space-y-1">
                                        <p className="font-semibold text-foreground">Opportunities Locked</p>
                                        <p className="text-xs max-w-[200px] mx-auto">Reach <span className="text-primary font-bold">NSQF Level 3</span> to unlock internship & job opportunities.</p>
                                    </div>
                                    <Button variant="outline" size="sm" className="mt-2" asChild>
                                        <Link href="/learning">Continue Learning</Link>
                                    </Button>
                                </div>
                            ) : jobs.length > 0 ? (
                                jobs.slice(0, 4).map((job, i) => (
                                    <div key={i} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium leading-none truncate max-w-[180px]">{job.title}</p>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="text-[10px] h-5">{job.company}</Badge>
                                                <span className="text-xs text-green-600 font-medium">{job.match_score || job.match || 90}% Match</span>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild>
                                            <Link href={`/resume/builder?jobId=${job.id}`}><ArrowRight className="h-4 w-4" /></Link>
                                        </Button>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full space-y-2 text-muted-foreground py-8">
                                    <Activity className="h-8 w-8 animate-pulse opacity-50" />
                                    <p className="text-sm">Scouting best roles for you...</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function Badge({ children, variant, className }: any) {
    return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className} ${variant === 'outline' ? 'text-foreground' : 'border-transparent bg-primary text-primary-foreground hover:bg-primary/80'}`}>{children}</span>
}

