"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy, BookOpen, Target, Activity, Lock } from "lucide-react";
import Link from "next/link";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell, YAxis } from 'recharts';

import { useState, useEffect, useRef } from "react";
import { useTour } from "@/components/providers/TourProvider";

export default function DashboardPage() {
    const [name, setName] = useState("Learner"); // Default if no profile
    const [role, setRole] = useState("Learner");
    const [level, setLevel] = useState("-");
    const [isGenerating, setIsGenerating] = useState(false);

    // Stats State
    const [verifiedSkills, setVerifiedSkills] = useState(0);
    const [totalSkills, setTotalSkills] = useState(0);
    const [studyHours, setStudyHours] = useState(0);
    const [mounted, setMounted] = useState(false);
    const [activityData, setActivityData] = useState<any[]>([]);

    const [jobs, setJobs] = useState<any[]>([]);

    // Tour Hook
    const { startTour } = useTour();

    // Prevent double-fetching in Strict Mode
    const fetchedRef = useRef(false);
    const roadmapGenRef = useRef(false);

    useEffect(() => {
        setMounted(true);
        // Delay tour start slightly
        setTimeout(() => startTour('dashboard'), 1500);

        // Define state variables for use in multiple blocks
        const role = localStorage.getItem("careerTargetRole");
        const profileStr = localStorage.getItem("userProfile");
        const hasRoadmap = localStorage.getItem("careerRoadmap");
        let isRoadmapValid = hasRoadmap && hasRoadmap !== "[]" && hasRoadmap.length > 5;

        // SANITY CHECK: Detect Bad Cache (e.g. ML Engineer getting Web Dev topics)
        if (role && isRoadmapValid && hasRoadmap) {
            const r = role.toLowerCase();
            const isML = r.includes('ml') || r.includes('data') || r.includes('ai') || r.includes('machine');

            if (isML) {
                const roadmapStr = hasRoadmap.toLowerCase();
                // If it's an ML role but contains basic web dev topics and NOT python, it's likely wrong
                if ((roadmapStr.includes("html5") || roadmapStr.includes("css styling")) && !roadmapStr.includes("python")) {
                    console.warn(`[Sanity Check] Mismatch detected for ${role}. Clearing cached roadmap.`);
                    localStorage.removeItem("careerRoadmap");
                    isRoadmapValid = false; // Trigger regeneration below
                }
            }
        }

        // --- BACKGROUND GENERATION LOGIC ---
        // STRICT MODE: Only generate if explicit 'careerTargetRole' exists (from Onboarding)
        // This prevents "zombie" roles from 'profile_role' after clearing cache.
        if (role && profileStr && !isRoadmapValid && !roadmapGenRef.current) {
            roadmapGenRef.current = true; // Lock immediately
            console.log("Background: Generating Roadmap for", role);

            setIsGenerating(true);
            localStorage.setItem("roadmap_generating", "true"); // Global flag

            // 1. Generate Roadmap
            fetch('/api/agents/path-builder', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    profile: JSON.parse(profileStr),
                    targetRole: role
                })
            })
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) {
                        console.log("Background: Roadmap Generated", data.length, "nodes");
                        localStorage.setItem("careerRoadmap", JSON.stringify(data));

                        // Update Local State Immediately
                        // Calculate Level
                        const completedNodes = data.filter((n: any) => n.status === 'completed');
                        const lastCompleted = completedNodes[completedNodes.length - 1];
                        if (lastCompleted) setLevel(lastCompleted.level || "NSQF Level 2");
                        else if (data.length > 0) setLevel(data[0].level || "NSQF Level 2");

                        // Calculate Skills
                        let totalTopics = 0;
                        data.forEach((node: any) => {
                            if (node.topics) totalTopics += node.topics.length;
                            else totalTopics += 4;
                        });
                        setTotalSkills(totalTopics > 0 ? totalTopics : 20);

                        setIsGenerating(false);
                        localStorage.removeItem("roadmap_generating");

                        // 2. Pre-fetch Content for First Module (Silent)
                        const startNode = data.find((n: any) => n.status === 'in-progress') || data[0];
                        if (startNode && startNode.topics) {
                            const firstTopic = startNode.topics[0];
                            console.log("Background: Pre-fetching video for", firstTopic);
                            fetch('/api/agents/learning-curator', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ topic: firstTopic, role: role })
                            }).catch(e => console.warn("Background fetch failed", e));
                        }
                    } else {
                        // Fallback if data is invalid
                        setIsGenerating(false);
                    }
                })
                .catch(err => {
                    console.error("Background Generation Failed", err);
                    setIsGenerating(false);
                    localStorage.removeItem("roadmap_generating");
                });
        }
        // -----------------------------------

        // Hydrate Activity Data for Chart
        const logs = JSON.parse(localStorage.getItem("learningActivity") || "[]");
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
        } else {
            const basicName = localStorage.getItem("userName");
            if (basicName) setName(basicName);
        }

        // 2. Hydrate Role & Progress
        const storedRole = localStorage.getItem("careerTargetRole");
        const storedRoadmap = localStorage.getItem("careerRoadmap");
        const storedCompleted = localStorage.getItem("completedLessons");

        if (storedRole) {
            setRole(storedRole);

            // Only fetch opportunities if we actually have a roadmap (and thus skills to match)
            // This prevents hitting API rate limits by running both PathBuilder and Scout simultaneously
            if (isRoadmapValid && !fetchedRef.current) {
                fetchOpportunities(storedRole);
                fetchedRef.current = true;
            }
        }

        let completedCount = 0;
        if (storedCompleted) {
            try {
                const c = JSON.parse(storedCompleted);
                const roleSpecific = c.filter((id: string) => id.startsWith(`${storedRole || ""}_`));
                completedCount = roleSpecific.length;
                setVerifiedSkills(completedCount);
                setStudyHours(Math.round(completedCount * 0.75 * 10) / 10);
            } catch (e) { }
        }

        if (storedRoadmap) {
            try {
                const roadmap = JSON.parse(storedRoadmap);
                const completedNodes = roadmap.filter((n: any) => n.status === 'completed');
                const lastCompleted = completedNodes[completedNodes.length - 1];
                if (lastCompleted) {
                    setLevel(lastCompleted.level || "NSQF Level 2");
                } else if (roadmap.length > 0) {
                    setLevel("NSQF Level 2");
                }

                let totalTopics = 0;
                roadmap.forEach((node: any) => {
                    if (node.topics && Array.isArray(node.topics)) {
                        totalTopics += node.topics.length;
                    } else {
                        totalTopics += 4;
                    }
                });
                setTotalSkills(totalTopics > 0 ? totalTopics : 20);

            } catch (e) {
                console.error("Error parsing roadmap for dashboard", e);
            }
        }
    }, []);

    const fetchOpportunities = (role: string) => {
        // 1. Check Cache
        const CACHE_KEY = `opportunities_${role}`;
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
            try {
                const { data, timestamp } = JSON.parse(cached);
                const AGE = Date.now() - timestamp;
                // Cache valid for 24 hours
                if (AGE < 24 * 60 * 60 * 1000) {
                    console.log("Using cached opportunities for", role);
                    setJobs(data);
                    return;
                }
            } catch (e) { localStorage.removeItem(CACHE_KEY); }
        }

        console.log("Fetching new opportunities for", role);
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
                if (Array.isArray(data)) {
                    setJobs(data);
                    // Cache Result
                    localStorage.setItem(CACHE_KEY, JSON.stringify({
                        data,
                        timestamp: Date.now()
                    }));
                }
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
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => {
                        localStorage.removeItem('tour_dashboard_seen');
                        startTour('dashboard');
                    }}>
                        Restart Tour
                    </Button>
                    <Button asChild className="gap-2 shadow-lg hover:shadow-primary/20 transition-all">
                        <Link href="/learning">Continue Learning <ArrowRight className="h-4 w-4" /></Link>
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card id="tour-level-card" className="hover:border-primary/50 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Current Level</CardTitle>
                        <Trophy className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        {isGenerating ? <div className="h-8 w-24 bg-muted animate-pulse rounded" /> : <div className="text-2xl font-bold">{level}</div>}
                        <p className="text-xs text-muted-foreground">{isGenerating ? "Analyzing Profile..." : "Based on verified skills"}</p>
                    </CardContent>
                </Card>

                <Card id="tour-roadmap-card" className="hover:border-primary/50 transition-colors">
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
                <Card id="tour-activity-chart" className="col-span-4 flex flex-col">
                    <CardHeader>
                        <CardTitle>Current Objective</CardTitle>
                        <CardDescription>Master core competencies for {role}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[250px] flex gap-6">
                        {isGenerating ? (
                            <div className="h-[250px] w-full bg-muted/5 rounded-lg border p-4 flex flex-col items-center justify-center space-y-4 animate-pulse">
                                <Activity className="h-12 w-12 text-primary animate-spin" />
                                <div className="text-center">
                                    <h3 className="font-semibold text-lg">Designing your Career Path...</h3>
                                    <p className="text-sm text-muted-foreground">AI is analyzing your profile and NSQF standards.</p>
                                </div>
                            </div>
                        ) : (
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
                        )}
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

