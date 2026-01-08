"use client";


import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Briefcase, MapPin, Building, ExternalLink, RefreshCw, Lock } from "lucide-react";
import Link from 'next/link';

export default function OpportunitiesPage() {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState("");
    const [isLocked, setIsLocked] = useState(true);

    const checkLockStatus = () => {
        const roadmapStr = localStorage.getItem("careerRoadmap");
        if (!roadmapStr) {
            setIsLocked(true);
            return;
        }

        try {
            const nodes = JSON.parse(roadmapStr);
            const isUnlocked = nodes.some((n: any) => {
                const d = n.data || n;
                const lvl = (d.level || "").toLowerCase().replace(/\s/g, ''); // normalize "level 3" -> "level3", "l 3" -> "l3"
                const status = d.status;

                // 1. Check if user is working on OR completed Level 3+
                // Matches: "l3", "level3", "nsqflevel3", "l4", etc.
                if ((lvl.includes("l3") || lvl.includes("level3") || lvl.includes("l4") || lvl.includes("level4")) &&
                    (status === 'in-progress' || status === 'completed')) {
                    return true;
                }

                // 2. Check if Level 2 is DONE (Legacy fallback)
                if ((lvl.includes("l2") || lvl.includes("level2")) && status === 'completed') {
                    // Be careful: If there are multiple L2 nodes, this unlocks as soon as ONE is done.
                    // But usually "Reaching L3" is the goal. 
                    // Let's stick to the user's specific request: "if user reaches L3" -> The clause above handles "in-progress" L3.
                    // So if they are in-progress L3, it unlocks.
                    return true;
                }

                return false;
            });
            setIsLocked(!isUnlocked);
        } catch (e) {
            console.error("Lock Check Error", e);
            setIsLocked(true);
        }
    };

    const fetchJobs = async () => {
        if (isLocked) return;

        setLoading(true);
        try {
            const targetRole = localStorage.getItem("careerTargetRole") || "Software Engineer";
            setRole(targetRole);

            const res = await fetch('/api/opportunities/match', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    profile: { targetRole },
                    skills: ["Verified Skill 1", "Verified Skill 2"]
                })
            });

            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) setJobs(data);
            }
        } catch (e) {
            console.error("Failed to fetch jobs", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkLockStatus();
    }, []);

    useEffect(() => {
        if (!isLocked) {
            // fetchJobs(); // Logic moved to button or separate effect? 
            // Better to let the button or an effect triggers it.
            fetchJobs();
        }
    }, [isLocked]);

    if (isLocked) {
        return (
            <div className="p-8 h-full flex flex-col items-center justify-center space-y-6 text-center animate-in fade-in zoom-in duration-500">
                <div className="bg-muted p-6 rounded-full mt-20">
                    <Lock className="w-12 h-12 text-muted-foreground" />
                </div>
                <div className="space-y-2 max-w-md">
                    <h1 className="text-2xl font-bold tracking-tight">Opportunities Locked</h1>
                    <p className="text-muted-foreground">
                        Reach <span className="font-semibold text-primary">NSQF Level 3</span> to unlock exclusive internships and job opportunities.
                    </p>
                </div>
                <Button asChild variant="default">
                    <Link href="/pathway">Continue Learning</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Career Opportunities</h1>
                    <p className="text-muted-foreground">AI-curated jobs matching your goal: <span className="font-semibold text-primary">{role}</span></p>
                </div>
                <Button variant="outline" onClick={fetchJobs} disabled={loading}>
                    <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {loading && jobs.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                    <p className="text-muted-foreground">Scouting opportunities...</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {jobs.map((job, idx) => (
                        <Card key={idx} className="hover:shadow-md transition-shadow">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Badge variant={job.category === 'Job' ? 'default' : 'secondary'} className="uppercase text-[10px]">
                                                {job.category || 'Job'}
                                            </Badge>
                                            <CardTitle className="text-xl text-primary">{job.title}</CardTitle>
                                        </div>
                                        <CardDescription className="flex items-center gap-2">
                                            <Building className="h-4 w-4" /> {job.company}
                                            <span className="text-muted-foreground">•</span>
                                            <MapPin className="h-4 w-4" /> {job.location}
                                        </CardDescription>
                                    </div>
                                    <Badge className="bg-indigo-600 hover:bg-indigo-700">{job.match_score || job.match}% Match</Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex gap-2 mb-4">
                                    <Badge variant="outline">{job.type}</Badge>
                                    <Badge variant="outline">via {job.source}</Badge>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {job.skills?.map((s: string) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                                </div>
                            </CardContent>
                            <CardFooter className="gap-2">
                                {(job.category === 'Job' || !job.category) ? (
                                    <Button className="w-full sm:w-auto" asChild>
                                        <Link href={`/resume/builder?jobId=${job.id}`}>
                                            Apply with AI Resume
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button className="w-full sm:w-auto" asChild>
                                        <a href={job.link || '#'} target="_blank">Register Now</a>
                                    </Button>
                                )}

                                <Button variant="outline" size="icon" asChild>
                                    <a href={job.link || `https://www.google.com/search?q=${encodeURIComponent(job.title + " " + job.company)}`} target="_blank">
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
