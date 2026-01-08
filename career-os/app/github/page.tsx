"use client";

import { useState, useEffect } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Github, LogIn, LogOut, GitFork, Activity } from "lucide-react";
import GitHubProfileCard from "@/components/github/GitHubProfileCard";
import RepoFocusView from "@/components/github/RepoFocusView";

export default function GitHubPage() {
    const { data: session, status } = useSession();
    const [profile, setProfile] = useState<any>(null);
    const [repos, setRepos] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const [hasFetched, setHasFetched] = useState(false);

    // Manual Trigger Only - No auto-fetch
    /*
    useEffect(() => {
        if (session?.accessToken) {
            fetchGitHubData();
        }
    }, [session]);
    */

    const handleConnect = async () => {
        if (!session) {
            // Full OAuth Flow
            signIn("github");
        } else {
            // Already authenticatd, just fetch
            await fetchGitHubData();
        }
    };

    const fetchGitHubData = async () => {
        if (!session?.accessToken) return;
        setLoading(true);
        try {
            // Fetch profile
            const profileRes = await fetch("https://api.github.com/user", {
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                    Accept: "application/vnd.github.v3+json",
                },
            });
            if (profileRes.ok) {
                const profileData = await profileRes.json();
                setProfile(profileData);
            }

            // Fetch repos
            const reposRes = await fetch("https://api.github.com/user/repos?sort=pushed&per_page=30", {
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                    Accept: "application/vnd.github.v3+json",
                },
            });
            if (reposRes.ok) {
                const reposData = await reposRes.json();
                setRepos(reposData);
                setHasFetched(true); // Enable View
            }
        } catch (error) {
            console.error("Failed to fetch GitHub data:", error);
        } finally {
            setLoading(false);
        }
    };

    // Loading state
    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    // Show Login/Connect Prompt if NOT fetched (Even if session exists, we wait for manual click)
    if (!session || !hasFetched) {
        return (
            <div className="min-h-screen p-6">
                <div className="max-w-2xl mx-auto pt-20">
                    <Card className="text-center">
                        <CardHeader>
                            <div className="mx-auto h-16 w-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-4">
                                <Github className="h-8 w-8 text-white" />
                            </div>
                            <CardTitle className="text-2xl">GitHub Profile Analyzer</CardTitle>
                            <CardDescription>
                                Connect your GitHub account to analyze your repositories, track your growth, and get AI-powered insights
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button
                                onClick={handleConnect}
                                size="lg"
                                className="bg-indigo-600 hover:bg-indigo-500"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        Fetching Data...
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="mr-2 h-4 w-4" />
                                        {session ? "Analyze My Profile" : "Connect with GitHub"}
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="mt-8 grid gap-4 md:grid-cols-3">
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <Activity className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                                <h3 className="font-semibold">Growth Analysis</h3>
                                <p className="text-sm text-muted-foreground">Track your coding progress over time</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <GitFork className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
                                <h3 className="font-semibold">Repo Insights</h3>
                                <p className="text-sm text-muted-foreground">Get structure grades and tips</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="pt-6 text-center">
                                <Github className="h-8 w-8 mx-auto text-purple-500 mb-2" />
                                <h3 className="font-semibold">AI Chat</h3>
                                <p className="text-sm text-muted-foreground">Ask questions about your code</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }

    // Logged in - show profile and repos
    return (
        <div className="min-h-screen p-6">
            <header className="mb-12 flex justify-between items-center max-w-7xl mx-auto py-4">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg">
                        <Activity className="text-white h-6 w-6" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        GitHub <span className="text-indigo-600 dark:text-indigo-400">Intelligence</span>
                    </h1>
                </div>

                <Button
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => signOut()}
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                </Button>
            </header>

            <main className="max-w-7xl mx-auto space-y-8">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : (
                    <>
                        {profile && <GitHubProfileCard profile={profile} />}

                        {repos.length > 0 && (
                            <div className="space-y-4">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    <GitFork className="h-5 w-5 text-indigo-500" />
                                    Your Repositories
                                </h2>
                                <RepoFocusView repos={repos} />
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
