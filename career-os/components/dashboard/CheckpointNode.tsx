"use client";

import { Handle, Position } from "reactflow";
import { Badge } from "@/components/ui/badge";
import { Lock, Unlock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckpointNodeProps {
    data: {
        label: string;
        status: "completed" | "current" | "locked";
    };
}

export default function CheckpointNode({ data }: CheckpointNodeProps) {
    const isLocked = data.status === "locked";
    const isCompleted = data.status === "completed";
    const isCurrent = data.status === "current";

    return (
        <div className="relative flex flex-col items-center justify-center w-32 group">
            <Handle
                type="target"
                position={Position.Left}
                className="opacity-0 w-1 h-1" // Hidden handle
            />

            <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500 z-10 shadow-xl",
                isCompleted && "border-emerald-400 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/30 scale-105",
                isCurrent && "border-white bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/50 ring-4 ring-blue-500/30 scale-110 animate-pulse-slow",
                isLocked && "border-slate-700 bg-slate-800 text-slate-500"
            )}>
                {isCompleted ? <CheckCircle2 className="w-6 h-6" /> :
                    isLocked ? <Lock className="w-5 h-5" /> :
                        <Unlock className="w-5 h-5 animate-pulse" />}
            </div>

            <div className={cn(
                "absolute -bottom-10 text-center transition-all duration-300 w-48 z-20",
                isCurrent ? "opacity-100 translate-y-0" : "opacity-80 group-hover:opacity-100"
            )}>
                <span className={cn(
                    "text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border shadow-md backdrop-blur-md",
                    isCompleted && "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
                    isCurrent && "bg-blue-600 text-white border-blue-400 shadow-blue-900/50",
                    isLocked && "bg-slate-900/60 text-slate-500 border-slate-700"
                )}>
                    {data.label}
                </span>
            </div>

            <Handle
                type="source"
                position={Position.Right}
                className="opacity-0 w-1 h-1"
            />
        </div>
    );
}
