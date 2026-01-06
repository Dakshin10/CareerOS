"use client";

import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, GitFork, Star, FileCode, CheckCircle, XCircle, AlertCircle, RefreshCw, FolderTree, BrainCircuit, Activity } from "lucide-react";
import { analyzeStructure, AnalysisResult } from "@/lib/github/analyzer";
import { fetchRepoTree, getRepoReadme, fetchBatchFileContents } from "@/lib/github/github";
import { detectConcepts, Concept } from "@/lib/github/detector";
import { fetchCommits, analyzeGrowth, GrowthAnalysis } from "@/lib/github/timeline";
import { FileTree } from "@/components/github/FileTree";
import { ConceptTable } from "@/components/github/ConceptTable";
import { GrowthTimeline } from "@/components/github/GrowthTimeline";

export default function RepoAnalysisPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();
    const repoName = params.name as string;

    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [repoInfo, setRepoInfo] = useState<any>(null);
    const [tree, setTree] = useState<any[]>([]);
    const [concepts, setConcepts] = useState<Concept[]>([]);
    const [growthAnalysis, setGrowthAnalysis] = useState<GrowthAnalysis | null>(null);
    const [codeFileCount, setCodeFileCount] = useState(0);

    useEffect(() => {
        if (session?.accessToken && repoName) {
            fetchAnalysis();
        }
    }, [session, repoName]);

    const fetchAnalysis = async () => {
        if (!session?.accessToken || !session?.user?.username) return;

        setLoading(true);
        setError(null);

        try {
            const owner = session.user.username;

            // Fetch repo info
            const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}`, {
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                    Accept: "application/vnd.github.v3+json",
                },
            });

            if (!repoRes.ok) {
                throw new Error("Failed to fetch repository info");
            }

            const repoData = await repoRes.json();
            setRepoInfo(repoData);

            // Fetch tree and readme for analysis
            const treeData = await fetchRepoTree(owner, repoName, session.accessToken);
            const treeItems = treeData.tree || [];
            setTree(treeItems);

            const readme = await getRepoReadme(session.accessToken, owner, repoName);

            // Analyze structure
            const result = analyzeStructure(treeItems, readme);
            setAnalysis(result);

            // Feature: Concept Detection
            const codeFiles = treeItems.filter((f: any) =>
                f.type === 'blob' &&
                /\.(js|ts|tsx|jsx|py|go|java|rs|sql)$/i.test(f.path) &&
                !f.path.includes('node_modules') &&
                !f.path.includes('dist')
            ).slice(0, 15);

            setCodeFileCount(codeFiles.length);

            const fileContents = await fetchBatchFileContents(owner, repoName, codeFiles.map((f: any) => f.path), session.accessToken);
            const conceptAnalysis = detectConcepts(fileContents);
            setConcepts(conceptAnalysis.concepts);

            // Feature: Growth Timeline
            const commits = await fetchCommits(owner, repoName, session.accessToken);
            const growth = analyzeGrowth(commits, conceptAnalysis.concepts);
            setGrowthAnalysis(growth);

        } catch (err: any) {
            console.error("Analysis error:", err);
            setError(err.message || "Failed to analyze repository");
        } finally {
            setLoading(false);
        }
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="text-muted-foreground">Analyzing {repoName}...</p>
                </div>
            </div>
        );
    }

    if (!session) {
        router.push("/github");
        return null;
    }

    if (error) {
        return (
            <div className="min-h-screen p-6">
                <div className="max-w-4xl mx-auto">
                    <Button variant="ghost" onClick={() => router.back()} className="mb-6">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Card className="text-center py-12">
                        <CardContent>
                            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                            <h2 className="text-xl font-bold mb-2">Analysis Failed</h2>
                            <p className="text-muted-foreground mb-4">{error}</p>
                            <Button onClick={fetchAnalysis}>
                                <RefreshCw className="mr-2 h-4 w-4" /> Try Again
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const gradeColors: Record<string, string> = {
        'A': 'text-emerald-500 bg-emerald-500/10',
        'B': 'text-blue-500 bg-blue-500/10',
        'C': 'text-yellow-500 bg-yellow-500/10',
        'D': 'text-orange-500 bg-orange-500/10',
        'F': 'text-red-500 bg-red-500/10',
    };

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Repositories
                    </Button>

                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <span className="text-indigo-500">/</span> {repoName}
                            </h1>
                            {repoInfo && (
                                <p className="text-muted-foreground mt-1">{repoInfo.description || "No description"}</p>
                            )}
                        </div>

                        {repoInfo && (
                            <div className="flex gap-4">
                                <Badge variant="secondary" className="gap-1">
                                    <Star className="h-3 w-3" /> {repoInfo.stargazers_count}
                                </Badge>
                                <Badge variant="secondary" className="gap-1">
                                    <GitFork className="h-3 w-3" /> {repoInfo.forks_count}
                                </Badge>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Grid Layout */}
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* LEFT COLUMN: Stats + File Tree */}
                    <div className="space-y-6">
                        {/* Grade Card */}
                        {analysis && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                        <span>Structure Grade</span>
                                        <div className={`text-4xl font-black px-4 py-1 rounded-lg ${gradeColors[analysis.grade]}`}>
                                            {analysis.grade}
                                        </div>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div>
                                            <div className="flex justify-between mb-2">
                                                <span className="text-sm text-muted-foreground">Overall Score</span>
                                                <span className="font-bold">{analysis.score}/100</span>
                                            </div>
                                            <Progress value={analysis.score} className="h-2" />
                                        </div>

                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <FileCode className="h-4 w-4" />
                                            <span>{analysis.fileCount} files analyzed</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Quality Checks */}
                        {analysis && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">Quality Checks</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {[
                                            { label: "README.md", check: analysis.checks.hasReadme },
                                            { label: "Tests Folder", check: analysis.checks.hasTests },
                                            { label: ".gitignore", check: analysis.checks.hasGitignore },
                                            { label: "Good Structure", check: analysis.checks.layering },
                                        ].map((item) => (
                                            <div key={item.label} className="flex items-center gap-3 p-2 rounded-lg bg-accent/50">
                                                {item.check ? (
                                                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                                                ) : (
                                                    <XCircle className="h-4 w-4 text-red-500" />
                                                )}
                                                <span className="text-sm">{item.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* File Breakdown */}
                        {analysis && analysis.breakdown.length > 0 && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">File Breakdown</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {analysis.breakdown.map((item) => (
                                            <div key={item.name} className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                                                    <span className="font-mono text-sm">.{item.name.toLowerCase()}</span>
                                                </div>
                                                <span className="text-muted-foreground text-sm">{item.value} files</span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* File Tree */}
                        {tree.length > 0 && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="flex items-center gap-2 text-base">
                                        <FolderTree className="h-4 w-4" /> Repository Files
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <FileTree items={tree} />
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* RIGHT COLUMNS: Main Analysis */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Improvement Suggestions */}
                        {analysis && analysis.fixes.length > 0 && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="flex items-center gap-2">
                                        <AlertCircle className="h-5 w-5 text-amber-500" />
                                        Improvement Suggestions
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {analysis.fixes.map((fix, i) => (
                                            <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300">
                                                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                                <span className="text-sm">{fix}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        )}

                        {/* Concepts & Skills Map */}
                        {concepts.length > 0 && (
                            <ConceptTable concepts={concepts} totalFiles={codeFileCount} />
                        )}

                        {/* Growth Timeline */}
                        {growthAnalysis && growthAnalysis.timeline.length > 0 && (
                            <GrowthTimeline analysis={growthAnalysis} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
