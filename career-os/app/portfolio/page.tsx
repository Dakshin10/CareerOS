"use client";

import { useState } from "react";
import { SkillDemo, SkillDemoCard } from "@/components/portfolio/SkillDemoCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Filter, Plus, Briefcase, Zap } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Mock Data
const MOCK_DEMOS: SkillDemo[] = [
    {
        id: "1",
        title: "E-Commerce Dashboard UI",
        description: "Built a responsive admin dashboard using React and Tailwind CSS. Implemented dark mode and data visualization charts.",
        skillTags: ["React", "Tailwind", "Data Viz"],
        roadmapLevel: "L4 Junior Dev",
        status: "verified",
        type: "image",
        submittedAt: "2025-12-28",
        aiScore: 92,
        thumbnailUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
        trainerFeedback: "Excellent component structure. The dark mode implementation is very smooth."
    },
    {
        id: "2",
        title: "API Integration Script",
        description: "Python script to fetch and process data from a public weather API. Handles error cases and rate limiting.",
        skillTags: ["Python", "API", "JSON"],
        roadmapLevel: "L3 Scripting",
        status: "pending",
        type: "document",
        submittedAt: "2026-01-01",
        aiScore: 85,
    },
    {
        id: "3",
        title: "Product Landing Page",
        description: "A high-conversion landing page with scroll animations.",
        skillTags: ["HTML", "CSS", "GSAP"],
        roadmapLevel: "L4 Junior Dev",
        status: "improvement",
        type: "link",
        submittedAt: "2025-11-15",
        aiScore: 65,
        trainerFeedback: "The animations cause some layout shift on mobile. Please optimize."
    }
];

export default function PortfolioPage() {
    const [demos, setDemos] = useState(MOCK_DEMOS);
    const [filter, setFilter] = useState("all");

    const filteredDemos = filter === "all" ? demos : demos.filter(d => d.status === filter);

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Skill Demonstrations</h1>
                    <p className="text-muted-foreground">Upload real proof of what you can do to unlock roadmap levels.</p>
                </div>

                {/* Upload Trigger */}
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="gap-2 shadow-lg hover:shadow-xl transition-all">
                            <Upload className="w-4 h-4" />
                            Upload Skill Demo
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Upload New Skill Demo</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Project Title</Label>
                                <Input placeholder="e.g. Personal Finance Tracker" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Type</Label>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" className="flex-1">Image</Button>
                                        <Button variant="outline" size="sm" className="flex-1">Link</Button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Level</Label>
                                    <Input placeholder="Auto-detecting..." disabled />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Description & Skills Used</Label>
                                <Textarea placeholder="Describe what you built and the tools you used..." />
                            </div>
                            <div className="border-2 border-dashed rounded-lg p-8 text-center text-muted-foreground cursor-pointer hover:bg-muted/50 transition-colors">
                                <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                <p className="text-sm">Drag and drop evidence files here</p>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="w-full">Submit for Verification</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Context Strip */}
            <div className="bg-gradient-to-r from-indigo-900/10 to-blue-900/10 border border-indigo-500/10 rounded-lg p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-full text-indigo-600 dark:text-indigo-400">
                        <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Current Focus</p>
                        <p className="font-semibold text-foreground">Targeting: Level 5 - Full Stack Developer</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                    <div className="flex flex-col items-end">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-bold">2/5 Skills Verified</span>
                    </div>
                    <div className="w-24 h-2 bg-background rounded-full overflow-hidden border">
                        <div className="w-[40%] h-full bg-emerald-500 rounded-full" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <Filter className="w-4 h-4 text-muted-foreground mr-2" />
                {["all", "verified", "pending", "improvement"].map(f => (
                    <Button
                        key={f}
                        variant={filter === f ? "secondary" : "ghost"}
                        size="sm"
                        onClick={() => setFilter(f)}
                        className="capitalize"
                    >
                        {f}
                    </Button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDemos.map(demo => (
                    <SkillDemoCard key={demo.id} demo={demo} />
                ))}

                {/* Empty State / Add Placeholder */}
                <div className="border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 text-center space-y-3 text-muted-foreground hover:bg-muted/30 transition-colors cursor-pointer group">
                    <div className="p-4 bg-muted rounded-full group-hover:bg-background transition-colors">
                        <Plus className="w-6 h-6 opacity-50" />
                    </div>
                    <div>
                        <p className="font-medium text-foreground">Add new demo</p>
                        <p className="text-xs">Showcase a new skill to level up</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
