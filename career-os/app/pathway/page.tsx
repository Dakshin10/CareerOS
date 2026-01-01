"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import RoadmapView from "@/components/roadmap/RoadmapView";
import { GeneratedPathway } from "@/types/career";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, SplitSquareHorizontal } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PathwayFilters } from "@/components/roadmap/PathwayFilters";

export default function PathwayPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [pathwayData, setPathwayData] = useState<{ primary: GeneratedPathway; alternative: GeneratedPathway } | null>(null);
    const [error, setError] = useState("");
    const [compareMode, setCompareMode] = useState(false);

    const generatePathway = async () => {
        setLoading(true);
        setError("");
        const storedProfile = localStorage.getItem("careerProfile");

        if (!storedProfile) {
            router.push("/profile");
            return;
        }

        try {
            const response = await fetch("/api/agent/pathway", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: storedProfile,
            });

            if (!response.ok) throw new Error("Failed to generate pathway");

            const data = await response.json();
            // Handle both legacy (single) and new (dual) API responses structure for robustness
            if (data.primary) {
                setPathwayData(data);
            } else {
                setPathwayData({ primary: data, alternative: data }); // Fallback
            }
        } catch (err) {
            setError("Failed to generate your personalized path. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        generatePathway();
    }, [router]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <h2 className="text-2xl font-bold">Analyzing your profile...</h2>
                <p className="text-muted-foreground">Our AI is designing your NSQF Career Pathway.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <h2 className="text-xl font-bold text-red-500 mb-2">Error</h2>
                <p className="mb-4">{error}</p>
                <Button onClick={generatePathway}>Try Again</Button>
            </div>
        );
    }

    return (
        <div className="container py-8 max-w-[1400px]">
            <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Your Career Roadmap</h1>
                    <p className="text-muted-foreground">
                        AI-generated NSQF aligned pathways based on your skills.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <PathwayFilters />
                    <div className="flex items-center space-x-2 border p-2 rounded-lg bg-muted/50">
                        <Switch id="compare-mode" checked={compareMode} onCheckedChange={setCompareMode} />
                        <Label htmlFor="compare-mode" className="flex items-center gap-2 cursor-pointer">
                            <SplitSquareHorizontal className="w-4 h-4" />
                            Compare
                        </Label>
                    </div>
                    <Button variant="outline" size="sm" onClick={generatePathway}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Regenerate
                    </Button>
                </div>
            </div>

            <div className={`grid gap-6 ${compareMode ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
                {/* Primary Path */}
                <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-500">
                    {compareMode && <h3 className="text-xl font-bold text-primary">Option A: {pathwayData?.primary.targetRole}</h3>}

                    {pathwayData?.primary.reasoning && (
                        <Card className="border-l-4 border-l-primary/50">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-lg">Why this path?</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {pathwayData.primary.reasoning}
                                </p>
                            </CardContent>
                        </Card>
                    )}
                    {pathwayData?.primary && <RoadmapView pathway={pathwayData.primary} />}
                </div>

                {/* Alternative Path (Only in Compare Mode) */}
                {compareMode && pathwayData?.alternative && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
                        <h3 className="text-xl font-bold text-orange-600">Option B: {pathwayData.alternative.targetRole}</h3>

                        <Card className="border-l-4 border-l-orange-500/50">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-lg">Alternative Perspective</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {pathwayData.alternative.reasoning}
                                </p>
                            </CardContent>
                        </Card>
                        <RoadmapView pathway={pathwayData.alternative} />
                    </div>
                )}
            </div>
        </div>
    );
}
