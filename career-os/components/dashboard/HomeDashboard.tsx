"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Play, FileText, Bell, Trophy, Zap, BookOpen, Upload, Briefcase, GraduationCap, ArrowRight, User as UserIcon, Settings as SettingsIcon, Menu } from "lucide-react";
import ProgressRing from "./ProgressRing";
import { DashboardActionCard } from "./DashboardActionCard";
import { DashboardRecommendationCard } from "./DashboardRecommendationCard";
import { DashboardStatsCard } from "./DashboardStatsCard";
import { DashboardApplicationTracker } from "./DashboardApplicationTracker";
import { DashboardSkillStatus } from "./DashboardSkillStatus";
import { DashboardCoachWidget } from "./DashboardCoachWidget";
import { SidebarDrawer } from "@/components/ui/SidebarDrawer";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export default function HomeDashboard() {
    const [userName, setUserName] = useState("Learner");
    const [loading, setLoading] = useState(true);

    // Load name from Supabase or local storage
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        async function loadProfile() {
            try {
                // Initialize Supabase
                const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
                const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

                if (!supabaseUrl || !supabaseKey) {
                    throw new Error("Supabase credentials missing");
                }

                const supabase = createClient(supabaseUrl, supabaseKey);

                const { data: { user } } = await supabase.auth.getUser();

                if (user) {
                    setUserName(user.user_metadata?.full_name || "Rahul");
                } else {
                    const stored = localStorage.getItem("userName");
                    if (stored) setUserName(stored);
                }
            } catch (error: any) {
                if (error.message !== "Supabase credentials missing") {
                    console.error("Error loading profile:", error);
                }
                const stored = localStorage.getItem("userName");
                if (stored) setUserName(stored);
            } finally {
                // Simulate loading delay for polish
                setTimeout(() => setLoading(false), 800);
            }
        }
        loadProfile();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-muted"></div>
                    <div className="h-4 w-48 bg-muted rounded"></div>
                    <div className="h-4 w-32 bg-muted rounded"></div>
                </div>
            </div>
        );
    }

    const actions = [
        { title: "Continue: React State Management", description: "Module 3 • 15 mins left", cta: "Resume", icon: Play, color: "text-blue-600 bg-blue-100" },
        { title: "Upload Skill Demonstration", description: "Required for Level 4 Certification", cta: "Upload", icon: Upload, color: "text-amber-600 bg-amber-100" },
        { title: "Review Trainer Feedback", description: "New comments on your Portfolio", cta: "View", icon: FileText, color: "text-green-600 bg-green-100" },
    ];

    const recommendations = [
        { title: "Junior React Developer", company: "TechCorp India", location: "Bangalore (Remote)", matchScore: 92, matchReason: "Strong React skills", type: "Job" },
        { title: "Frontend Apprentice", company: "StartUp Inc", location: "Delhi NCR", matchScore: 88, matchReason: "Certified L4 Ready", type: "Apprenticeship" },
        { title: "UI Engineering Intern", company: "Design Studio", location: "Mumbai", matchScore: 85, matchReason: "Portfolio Match", type: "Internship" },
    ];

    return (
        <div className="space-y-6 pb-20">
            <SidebarDrawer isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* 3️⃣ Identity & Context Widget (Top Strip) */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 bg-card rounded-xl border shadow-sm animate-in fade-in slide-in-from-top-4 duration-500 gap-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(true)}>
                        <Menu className="w-6 h-6" />
                    </Button>

                    <Link href="/profile" className="flex items-center gap-4 group cursor-pointer hover:opacity-80 transition-opacity">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-violet-500 flex items-center justify-center text-primary-foreground font-bold shadow-sm text-lg">
                            <UserIcon className="w-6 h-6" />
                        </div>
                        <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-foreground">
                                    {userName}
                                </h1>
                                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">Learner</Badge>
                            </div>
                            <p className="text-muted-foreground flex items-center gap-2 text-xs md:text-sm">
                                <span className="font-medium text-foreground">NSQF Level 4</span>
                                <span className="text-muted-foreground/30">•</span>
                                <span>Full Stack Developer Pathway</span>
                                <span className="text-muted-foreground/30">•</span>
                                <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded text-[10px] font-medium border border-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900">IT-ITeS</span>
                            </p>
                        </div>
                    </Link>
                </div>

                {/* 1️⃣3️⃣ Global Utility Controls */}
                <div className="flex items-center gap-2 mt-4 md:mt-0">
                    <LanguageSwitcher />
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                        <Bell className="w-5 h-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                        <SettingsIcon className="w-5 h-5" />
                    </Button>
                </div>
            </header>

            {/* 2️⃣ Overall Layout Structure: Modular Grid */}
            < div className="grid grid-cols-1 md:grid-cols-12 gap-6" >

                {/* 4️⃣ Primary Grid: Core Progress & Actions (Col-span-8) */}
                < div className="md:col-span-8 space-y-6" >
                    {/* Progress Tracker Widget */}
                    < Link href="/pathway" className="block group" >
                        <section className="bg-card rounded-2xl p-6 border shadow-sm relative overflow-hidden transition-all group-hover:shadow-md group-hover:border-primary/20">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none group-hover:bg-primary/10 transition-all"></div>
                            <div className="flex flex-col sm:flex-row items-center gap-8 relative z-10">
                                <div className="flex-shrink-0">
                                    <ProgressRing progress={42} size={130} strokeWidth={10} label="L4 Ready" />
                                </div>
                                <div className="flex-1 space-y-4 w-full">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-lg font-bold group-hover:text-primary transition-colors">Pathway Progress</h3>
                                            <p className="text-sm text-muted-foreground">Level 4 Certification Track</p>
                                        </div>
                                        <div className="text-right hidden sm:block">
                                            <span className="text-2xl font-bold text-foreground">42%</span>
                                            <p className="text-xs text-muted-foreground">Completed</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="p-2 bg-secondary/30 rounded border text-center">
                                            <div className="text-xl font-bold">3/8</div>
                                            <div className="text-[10px] text-muted-foreground uppercase">Modules</div>
                                        </div>
                                        <div className="p-2 bg-secondary/30 rounded border text-center">
                                            <div className="text-xl font-bold">2</div>
                                            <div className="text-[10px] text-muted-foreground uppercase">Demos</div>
                                        </div>
                                        <div className="p-2 bg-secondary/30 rounded border text-center">
                                            <div className="text-xl font-bold">4</div>
                                            <div className="text-[10px] text-muted-foreground uppercase">Quizzes</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 rounded-lg border border-amber-100 dark:border-amber-900">
                                        <Trophy className="w-4 h-4" />
                                        <span className="font-semibold">Next Milestone:</span> Upload Bricklaying Skill Demo
                                    </div>
                                </div>
                            </div>
                        </section>
                    </Link >

                    {/* 5️⃣ Today’s Actions */}
                    < section className="space-y-4" >
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <Zap className="w-4 h-4 text-yellow-500 fill-yellow-500" /> Today's Actions
                            </h3>
                        </div>
                        <div className="grid sm:grid-cols-2 xl:grid-cols-2 gap-4">
                            {actions.map((action, i) => (
                                <DashboardActionCard
                                    key={i}
                                    title={action.title}
                                    description={action.description}
                                    ctaLabel={action.cta}
                                    icon={action.icon}
                                    colorClass={action.color}
                                    href={action.cta === "Resume" ? "/learning" : action.cta === "Upload" ? "/profile" : "/pathway"}
                                />
                            ))}
                        </div>
                    </section >

                    {/* 8️⃣ Career Opportunities Widget */}
                    < section className="space-y-4" >
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold">Best Matches for You</h3>
                            <Link href="/opportunities" className="text-sm text-primary hover:underline">View All</Link>
                        </div>
                        <div className="grid sm:grid-cols-2 xl:grid-cols-2 gap-4">
                            {recommendations.map((job, i) => (
                                <DashboardRecommendationCard key={i} {...job} href="/opportunities" />
                            ))}
                        </div>
                    </section >
                </div >

                {/* Secondary Grid: Status & Insights (Col-span-4) */}
                < div className="md:col-span-4 space-y-6 flex flex-col h-full" >

                    {/* 6️⃣ Learning Status Widget */}
                    < Link href="/learning" className="block flex-1 min-h-[160px]" >
                        <Card className="h-full hover:shadow-md transition-all hover:border-primary/20 group cursor-pointer border-l-4 border-l-primary flex flex-col justify-between">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-bold flex justify-between items-center text-muted-foreground uppercase tracking-wider">
                                    Learning Snapshot
                                    <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200 text-[10px]">Active</Badge>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 flex-1 flex flex-col justify-end">
                                <div>
                                    <h4 className="font-bold text-base line-clamp-1 group-hover:text-primary transition-colors">Frontend Engineering</h4>
                                    <p className="text-xs text-muted-foreground line-clamp-1">Topic: React Hooks & State Management</p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs font-medium">
                                        <span>Progress</span>
                                        <span>65%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-[65%] rounded-full"></div>
                                    </div>
                                </div>
                                <Button size="sm" className="w-full text-xs h-8">Resume Module</Button>
                            </CardContent>
                        </Card>
                    </Link >

                    {/* 7️⃣ Skill Evidence & Portfolio Widget */}
                    < div className="flex-1 min-h-[160px]" >
                        <DashboardSkillStatus />
                    </div >

                    {/* 9️⃣ Application Tracker Widget */}
                    < div className="flex-1 min-h-[140px]" >
                        <DashboardApplicationTracker />
                    </div >

                    {/* 🔟 Guidance & AI Coach Widget */}
                    < div >
                        <DashboardCoachWidget />
                    </div >
                </div >
            </div >

            {/* 1️⃣0️⃣ Floating Coach Entry (Still kept as fallback/utility) */}
            < div className="fixed bottom-6 right-6 z-50" >
                <Link href="/guidance">
                    <Button size="lg" className="rounded-full h-14 w-14 shadow-xl bg-gradient-to-tr from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 border-2 border-white/20 transition-transform hover:scale-105 active:scale-95">
                        <span className="sr-only">AI Career Coach</span>
                        <img src="https://api.dicebear.com/7.x/bottts/svg?seed=CareerCoach" alt="AI" className="w-8 h-8 filter brightness-0 invert" />
                    </Button>
                </Link>
            </div >
        </div >
    );
}
