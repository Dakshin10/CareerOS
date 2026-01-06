"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { User, Mail, Shield, Briefcase, MapPin, Loader2, LogOut, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
    const { user, profile, isLoading, signOut } = useAuth();
    const router = useRouter();

    // Local state for editing form
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        displayName: "",
        location: "",
        role: "",
        domain: "",
        pace: "normal",
        availability: "10-20"
    });

    useEffect(() => {
        if (profile) {
            setFormData({
                displayName: profile.name || "",
                location: localStorage.getItem("profile_location") || "India",
                role: localStorage.getItem("profile_role") || "Software Engineer",
                domain: localStorage.getItem("profile_domain") || "Full Stack Development",
                pace: localStorage.getItem("profile_pace") || "moderate",
                availability: localStorage.getItem("profile_availability") || "20"
            });
        }
    }, [profile]);

    const handleSave = () => {
        // Save to local storage for persistence (Simulating backend update)
        localStorage.setItem("userName", formData.displayName);
        localStorage.setItem("profile_location", formData.location);
        localStorage.setItem("profile_role", formData.role);
        localStorage.setItem("profile_domain", formData.domain);
        localStorage.setItem("profile_pace", formData.pace);
        localStorage.setItem("profile_availability", formData.availability);

        // Force reload to update AuthProvider (or we could expose a setProfile method in AuthProvider)
        window.location.reload();
        setIsEditing(false);
    };

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/auth");
        }
    }, [user, isLoading, router]);

    if (isLoading || !user) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
    }

    return (
        <div className="max-w-4xl mx-auto p-6 md:p-8 space-y-8 animate-in fade-in duration-500">

            {/* HEADER */}
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                <Avatar className="h-24 w-24 md:h-32 md:w-32 border-4 border-background shadow-xl">
                    <AvatarImage src={profile?.avatar_url} />
                    <AvatarFallback className="text-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white">
                        {profile?.name?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight uppercase">{profile?.name}</h1>
                    <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <span>{profile?.email}</span>
                    </div>
                    <div className="flex items-center justify-center md:justify-start gap-2">
                        <Badge variant="secondary" className="gap-1 bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                            <img src="https://www.google.com/favicon.ico" className="w-3 h-3" alt="Google" />
                            Signed in with Google
                        </Badge>
                        <Badge variant="outline" className="gap-1">
                            <Shield className="w-3 h-3" />
                            {profile?.role?.toUpperCase()} Account
                        </Badge>
                    </div>
                </div>
                <div className="md:ml-auto">
                    {!isEditing ? (
                        <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                    ) : (
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                            <Button onClick={handleSave}>Save Changes</Button>
                        </div>
                    )}
                </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* LEFT COLUMN - PERSONAL INFO */}
                <div className="space-y-6 md:col-span-2">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <User className="w-5 h-5 text-indigo-500" />
                                <CardTitle>Basic Information</CardTitle>
                            </div>
                            <CardDescription>Your personal details and public profile settings.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Display Name</Label>
                                <Input
                                    id="name"
                                    value={formData.displayName}
                                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                                    disabled={!isEditing}
                                />
                                <p className="text-xs text-muted-foreground">This name will be displayed on your dashboard and certificates.</p>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="location">Location</Label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="location"
                                        className="pl-9"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        disabled={!isEditing}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Briefcase className="w-5 h-5 text-indigo-500" />
                                <CardTitle>Career Preferences</CardTitle>
                            </div>
                            <CardDescription>These settings help us tailor your learning roadmap.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Target Role</Label>
                                    <Input
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        disabled={!isEditing}
                                        placeholder="e.g. UX Designer"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Preferred Domain</Label>
                                    <Input
                                        value={formData.domain}
                                        onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                                        disabled={!isEditing}
                                        placeholder="e.g. Technology"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Weekly Availability</Label>
                                    <Select
                                        disabled={!isEditing}
                                        value={formData.availability}
                                        onValueChange={(val) => setFormData({ ...formData, availability: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select hours" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="5">5-10 Hours</SelectItem>
                                            <SelectItem value="10">10-20 Hours</SelectItem>
                                            <SelectItem value="20">20+ Hours</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Learning Pace</Label>
                                    <Select
                                        disabled={!isEditing}
                                        value={formData.pace}
                                        onValueChange={(val) => setFormData({ ...formData, pace: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select pace" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="relaxed">Relaxed</SelectItem>
                                            <SelectItem value="moderate">Moderate</SelectItem>
                                            <SelectItem value="intensive">Intensive</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* RIGHT COLUMN - ACCOUNT & SECURITY */}
                <div className="space-y-6">
                    <Card className="bg-muted/30">
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Shield className="w-5 h-5 text-emerald-500" />
                                <CardTitle className="text-base">Account Security</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1">
                                <Label className="text-xs text-muted-foreground">Email Address</Label>
                                <div className="font-medium flex items-center gap-2">
                                    {profile?.email}
                                    <CheckCircle2 className="w-3 h-3 text-green-500" />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs text-muted-foreground">Authentication Method</Label>
                                <div className="font-medium">Google OAuth 2.0</div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs text-muted-foreground">User ID</Label>
                                <div className="text-xs font-mono bg-muted p-1 rounded break-all">
                                    {user.uid}
                                </div>
                            </div>
                            <Separator />
                            <div className="pt-2">
                                <Button variant="destructive" className="w-full" onClick={() => signOut()}>
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Sign Out
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
