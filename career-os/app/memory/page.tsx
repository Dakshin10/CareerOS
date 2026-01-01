"use client";

import { useState } from "react";
import { MemoryCard } from "@/components/memory/MemoryCard";
import { MemoryItem } from "@/components/memory/constants";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, Brain, History } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock Data
const MOCK_MEMORY: MemoryItem[] = [
    {
        id: "1",
        type: "roadmap",
        title: "Generated Full Stack Pathway",
        date: "2 hours ago",
        summary: "Created a new Level 0 to Level 6 dynamic roadmap focused on React and Node.js foundation.",
        tags: ["React", "Node.js"],
        usedByAI: true,
        metadata: { skills: ["JavaScript", "HTML"], fromLevel: "L0", toLevel: "L6" }
    },
    {
        id: "2",
        type: "skill",
        title: "Completed Python Basics",
        date: "2 days ago",
        summary: "Marked Python Level 1 checkpoint as completed. Added 'Python' to verified skills.",
        tags: ["Python", "Backend"],
        usedByAI: true,
        metadata: { skills: ["Python", "Syntax"] }
    },
    {
        id: "3",
        type: "decision",
        title: "switched to Fast Track Mode",
        date: "1 week ago",
        summary: "User explicitly requested a faster pace, reducing module duration estimates by 30%.",
        tags: ["Preference", "Pace"],
        usedByAI: true,
    },
    {
        id: "4",
        type: "reflection",
        title: "Weekly Check-in Note",
        date: "2 weeks ago",
        summary: "User noted feeling confident with frontend but struggling with database concepts.",
        tags: ["Reflection", "Confidence"],
        usedByAI: false,
    }
];

export default function MemoryPage() {
    const [memories, setMemories] = useState(MOCK_MEMORY);
    const [filterType, setFilterType] = useState<string>("all");
    const [searchTerm, setSearchTerm] = useState("");

    const handleDelete = (id: string) => {
        setMemories(prev => prev.filter(m => m.id !== id));
    };

    const filteredMemories = memories.filter(m => {
        const matchesType = filterType === "all" || m.type === filterType;
        const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.summary.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesType && matchesSearch;
    });

    return (
        <div className="p-6 md:p-8 max-w-[1200px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                        <History className="w-8 h-8 text-indigo-500" />
                        My Memory
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        A history of your career decisions, generated roadmaps, and progress updates.
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/30 px-3 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                    <Brain className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                        {memories.filter(m => m.usedByAI).length} Active Memories used by AI
                    </span>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-4 items-center bg-card p-4 rounded-xl border shadow-sm">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search your history..."
                        className="pl-9 bg-background"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <Tabs defaultValue="all" value={filterType} onValueChange={setFilterType} className="flex-1 w-full md:w-auto">
                    <TabsList className="grid w-full grid-cols-5 md:w-auto">
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="roadmap">Roadmaps</TabsTrigger>
                        <TabsTrigger value="skill">Skills</TabsTrigger>
                        <TabsTrigger value="decision">Decisions</TabsTrigger>
                        <TabsTrigger value="reflection">Reflections</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Memory Stream */}
            <div className="space-y-4 max-w-3xl mx-auto md:mx-0">
                {filteredMemories.length > 0 ? (
                    filteredMemories.map((item) => (
                        <MemoryCard key={item.id} item={item} onDelete={handleDelete} />
                    ))
                ) : (
                    <div className="text-center py-20 border-2 border-dashed rounded-xl opacity-50">
                        <History className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                        <h3 className="text-lg font-medium">No active memories found</h3>
                        <p className="text-sm text-muted-foreground">Try adjusting your filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
