"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle, Play, FileText, Bell, Trophy, Users, TrendingUp, AlertCircle } from "lucide-react";
import ProgressRing from "./ProgressRing";
import Link from "next/link";
import InsightsDashboard from "./InsightsDashboard";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

export default function HomeDashboard() {
    const [userName, setUserName] = useState("Learner");

    // Load name from local storage or Supabase
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem("userName");
            if (stored) setUserName(stored);

            // Attempt to fetch from Supabase if keys exist
            // const fetchUser = async () => {
            //    ... implementation
            // }
        }
    }, []);

    return (
        <div className="space-y-8">
            <div className="space-y-6 animate-in fade-in duration-500">
                {/* Greeting & Summary */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Namaste, {userName}! 🙏</h1>
                        <p className="text-muted-foreground">
                            <span className="font-semibold text-primary">Full Stack Developer Pathway</span> • NSQF Level 4
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <Button variant="outline" size="icon">
                            <Bell className="w-5 h-5" />
                        </Button>
                        <Button>Resume Learning</Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Progress Card */}
                    <Card className="col-span-1 md:col-span-1 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800 border-none shadow-md">
                        <CardContent className="flex items-center justify-between p-6">
                            <div className="space-y-2">
                                <h3 className="font-semibold text-lg">Current Module</h3>
                                <p className="text-sm text-muted-foreground">Frontend Engineering</p>
                                <Badge variant="secondary" className="mt-2">Module 3/8</Badge>
                            </div>
                            <ProgressRing progress={42} label="Done" />
                        </CardContent>
                    </Card>

                    {/* Today's Actions */}
                    <Card className="col-span-1 md:col-span-2">
                        <CardHeader>
                            <CardTitle className="text-lg">Today's Actions</CardTitle>
                            <CardDescription>Stay on track to reach your goal.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="flex items-center justify-between p-3 bg-muted rounded-lg border-l-4 border-l-green-500">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 dark:bg-green-900 rounded-full">
                                        <Play className="w-4 h-4 text-green-700 dark:text-green-300" />
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-sm">Watch: "React State Management"</h4>
                                        <p className="text-xs text-muted-foreground">15 mins • Video Lesson</p>
                                    </div>
                                </div>
                                <Button size="sm" variant="ghost">Start</Button>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-muted rounded-lg border-l-4 border-l-blue-500">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-full">
                                        <FileText className="w-4 h-4 text-blue-700 dark:text-blue-300" />
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-sm">Upload: Project Portfolio</h4>
                                        <p className="text-xs text-muted-foreground">For Level 4 Verify</p>
                                    </div>
                                </div>
                                <Button size="sm" variant="ghost">Upload</Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Embed Existing Dashboard for Stats */}
                <InsightsDashboard />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-primary/5 border-primary/20">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Skills Verified</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">12/35</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Attendance</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">92%</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm">Upcoming Interview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-base font-medium">TechCorp India</div>
                            <div className="text-xs text-muted-foreground">Tomorrow, 10:00 AM</div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div >
    );
}
