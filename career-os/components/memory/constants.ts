import { Map, Zap, GitBranch, MessageSquare, Brain } from "lucide-react";

export type MemoryType = "roadmap" | "skill" | "decision" | "reflection";

export interface MemoryItem {
    id: string;
    type: MemoryType;
    title: string;
    summary: string;
    date: string; // ISO or relative string like "2 days ago" for mock
    tags: string[];
    usedByAI: boolean;
    metadata?: {
        skills?: string[];
        fromLevel?: string;
        toLevel?: string;
    };
}

export const MEMORY_ICONS = {
    roadmap: Map,
    skill: Zap,
    decision: GitBranch,
    reflection: MessageSquare,
};

export const MEMORY_COLORS = {
    roadmap: "border-blue-500/50 bg-blue-500/5 hover:bg-blue-500/10",
    skill: "border-emerald-500/50 bg-emerald-500/5 hover:bg-emerald-500/10",
    decision: "border-orange-500/50 bg-orange-500/5 hover:bg-orange-500/10",
    reflection: "border-slate-500/50 bg-slate-500/5 hover:bg-slate-500/10",
};

export const MEMORY_ACCENTS = {
    roadmap: "text-blue-500",
    skill: "text-emerald-500",
    decision: "text-orange-500",
    reflection: "text-slate-500",
};
