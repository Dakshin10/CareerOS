"use client";

import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Laptop, Bell, Shield, User, Trash2, LogOut } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    // Notification States
    const [emailNotifs, setEmailNotifs] = useState(true);
    const [pushNotifs, setPushNotifs] = useState(false);

    // Privacy States
    const [publicProfile, setPublicProfile] = useState(true);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleSignOut = async () => {
        // Clear local storage
        localStorage.clear();

        // Supabase Signout if configured
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        if (supabaseUrl && supabaseKey) {
            const supabase = createClient(supabaseUrl, supabaseKey);
            await supabase.auth.signOut();
        }

        router.push("/auth/login");
    };

    const clearCache = () => {
        localStorage.removeItem("careerProfile");
        alert("Career Roadmap cache cleared. You can now regenerate your path.");
    };

    if (!mounted) {
        return <div className="p-8">Loading settings...</div>;
    }

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your account preferences and app appearance.</p>
            </div>

            {/* APPEARANCE SECTION */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Laptop className="w-5 h-5 text-indigo-500" />
                        <CardTitle>Appearance</CardTitle>
                    </div>
                    <CardDescription>Customize how CareerOS looks on your device.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6">
                    <div className="grid grid-cols-3 gap-4">
                        <div
                            className={`flex flex-col items-center justify-between rounded-md border-2 p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${theme === 'light' ? 'border-primary bg-accent/50' : 'border-muted'}`}
                            onClick={() => setTheme("light")}
                        >
                            <Sun className="mb-3 h-6 w-6" />
                            <span className="text-sm font-medium">Light</span>
                        </div>
                        <div
                            className={`flex flex-col items-center justify-between rounded-md border-2 p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${theme === 'dark' ? 'border-primary bg-accent/50' : 'border-muted'}`}
                            onClick={() => setTheme("dark")}
                        >
                            <Moon className="mb-3 h-6 w-6" />
                            <span className="text-sm font-medium">Dark</span>
                        </div>
                        <div
                            className={`flex flex-col items-center justify-between rounded-md border-2 p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${theme === 'system' ? 'border-primary bg-accent/50' : 'border-muted'}`}
                            onClick={() => setTheme("system")}
                        >
                            <Laptop className="mb-3 h-6 w-6" />
                            <span className="text-sm font-medium">System</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* NOTIFICATIONS SECTION */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Bell className="w-5 h-5 text-orange-500" />
                        <CardTitle>Notifications</CardTitle>
                    </div>
                    <CardDescription>Configure how you receive alerts and updates.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between space-x-2">
                        <Label htmlFor="email-notifs" className="flex flex-col space-y-1">
                            <span>Email Alerts</span>
                            <span className="font-normal text-xs text-muted-foreground">Receive weekly progress summaries and job alerts.</span>
                        </Label>
                        <Switch id="email-notifs" checked={emailNotifs} onCheckedChange={setEmailNotifs} />
                    </div>
                    <div className="flex items-center justify-between space-x-2">
                        <Label htmlFor="push-notifs" className="flex flex-col space-y-1">
                            <span>Push Notifications</span>
                            <span className="font-normal text-xs text-muted-foreground">Get instant updates on your learning roadmap status.</span>
                        </Label>
                        <Switch id="push-notifs" checked={pushNotifs} onCheckedChange={setPushNotifs} />
                    </div>
                </CardContent>
            </Card>

            {/* PRIVACY SECTION */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-emerald-500" />
                        <CardTitle>Privacy & Data</CardTitle>
                    </div>
                    <CardDescription>Manage your public visibility and storage.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between space-x-2">
                        <Label htmlFor="public-profile" className="flex flex-col space-y-1">
                            <span>Public Profile</span>
                            <span className="font-normal text-xs text-muted-foreground">Allow recruiters to see your verified skills and badges.</span>
                        </Label>
                        <Switch id="public-profile" checked={publicProfile} onCheckedChange={setPublicProfile} />
                    </div>

                    <div className="separator border-t my-4" />

                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-destructive">Clear Roadmap Cache</p>
                            <p className="text-xs text-muted-foreground">Reset your generated career path data on this device.</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={clearCache} className="text-destructive hover:bg-destructive/10 border-destructive/20">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Clear Cache
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* ACCOUNT ACTIONS */}
            <div className="flex justify-end pt-4">
                <Button variant="destructive" onClick={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                </Button>
            </div>
        </div>
    );
}
