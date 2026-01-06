"use client";

import { Handle, Position } from "reactflow";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Lock, CheckCircle2, PlayCircle, ArrowRight, Briefcase, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoadmapNodeProps {
    data: {
        title: string;
        nsqfLevel: string;
        status: "completed" | "current" | "locked" | "alternative";
        skills?: string[];
        duration?: string;
        outcome?: string;
    };
}

export default function RoadmapNodeCard({ data }: RoadmapNodeProps) {
    const isLocked = data.status === "locked";
    const isCompleted = data.status === "completed";
    const isCurrent = data.status === "current";
    const isAlternative = data.status === "alternative";

    return (
        <div className={cn(
            "w-[320px] transition-all duration-500 relative group",
            isCurrent ? "scale-105 z-20" : "scale-100 opacity-90 hover:opacity-100"
        )}>
            <Handle
                type="target"
                position={Position.Left}
                className={cn(
                    "!w-4 !h-4 !border-4 !absolute !-left-2 transition-colors duration-300",
                    isLocked ? "!bg-slate-800 !border-slate-600" :
                        isAlternative ? "!bg-orange-100 !border-orange-300" :
                            isCompleted ? "!bg-emerald-500 !border-emerald-200" :
                                "!bg-indigo-600 !border-white shadow-[0_0_10px_rgba(79,70,229,0.6)]"
                )}
            />

            <Card className={cn(
                "border-0 overflow-hidden h-full flex flex-col shadow-xl transition-all duration-300 ring-1",
                isCompleted && "bg-gradient-to-br from-emerald-900/20 to-emerald-950/20 ring-emerald-500/30",
                isCurrent && "bg-gradient-to-br from-blue-950/90 to-indigo-950/90 ring-blue-500 shadow-blue-500/20",
                isLocked && "bg-slate-900/50 ring-white/5",
                isAlternative && "bg-orange-950/10 border-dashed ring-orange-500/20"
            )}>
                {/* Header Status Strip */}
                <div className={cn(
                    "h-1.5 w-full transition-colors",
                    isCompleted && "bg-emerald-500",
                    isCurrent && "bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500 animate-gradient-x",
                    isLocked && "bg-slate-700",
                    isAlternative && "bg-orange-500/50"
                )} />

                <CardHeader className="p-5 pb-3 space-y-3">
                    <div className="flex justify-between items-center">
                        <Badge variant="outline"
                            className={cn(
                                "font-bold px-2.5 py-0.5 text-[10px] tracking-widest uppercase border backdrop-blur-md",
                                isCompleted && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                                isCurrent && "bg-blue-500 text-white border-blue-400 shadow-lg shadow-blue-900/20",
                                isLocked && "bg-slate-800 text-slate-500 border-slate-700",
                                isAlternative && "bg-orange-500/10 text-orange-300 border-orange-500/20"
                            )}>
                            {data.nsqfLevel === "0" ? "FOUNDATION START" : `NSQF L${data.nsqfLevel}`}
                        </Badge>
                        {isCompleted && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                        {isCurrent && <div className="text-[10px] font-bold text-blue-200 animate-pulse flex items-center gap-1"><span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span></span> IN PROGRESS</div>}
                        {isLocked && <Lock className="w-4 h-4 text-slate-700" />}
                    </div>

                    <CardTitle className={cn(
                        "text-lg font-bold leading-tight tracking-tight",
                        isLocked ? "text-slate-600" : "text-foreground"
                    )}>
                        {data.title}
                    </CardTitle>

                    {data.outcome && !isLocked && (
                        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-secondary/20 px-2 py-1.5 rounded w-fit border border-secondary/20">
                            <Briefcase className="w-3.5 h-3.5" />
                            <span>{data.outcome}</span>
                        </div>
                    )}
                </CardHeader>

                <CardContent className="p-5 pt-0 pb-4 flex-grow space-y-4">
                    {!isLocked && data.skills && data.skills.length > 0 && (
                        <div className="space-y-2.5">
                            <div className="text-[9px] uppercase tracking-widest text-muted-foreground/60 font-bold flex items-center gap-1.5">
                                <Star className="w-3 h-3 text-yellow-500/50" /> Key Skills
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {data.skills.slice(0, 3).map((skill, i) => (
                                    <span key={i} className={cn(
                                        "text-[10px] px-2.5 py-1 rounded-full font-medium transition-colors border",
                                        isCurrent
                                            ? "bg-blue-500/10 text-blue-200 border-blue-500/20"
                                            : "bg-secondary/40 text-secondary-foreground/80 border-transparent"
                                    )}>
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {data.duration && (
                        <div className={cn(
                            "flex items-center gap-2 text-xs font-medium bg-secondary/10 px-3 py-1.5 rounded-md w-fit mt-auto border border-white/5",
                            isLocked ? "text-slate-600" : "text-muted-foreground"
                        )}>
                            <Clock className="w-3.5 h-3.5" />
                            <span>{data.duration}</span>
                        </div>
                    )}
                </CardContent>

                {!isLocked && (
                    <div className={cn(
                        "p-3 text-[10px] font-bold text-center uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 border-t border-white/5",
                        isCurrent
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500"
                            : "bg-secondary/5 text-muted-foreground hover:bg-secondary/10 hover:text-foreground cursor-pointer"
                    )}>
                        {isCurrent ? "Continue Journey" : "View Curriculum"}
                        {isCurrent && <ArrowRight className="w-3 h-3" />}
                    </div>
                )}
            </Card>

            <Handle
                type="source"
                position={Position.Right}
                className={cn(
                    "!w-4 !h-4 !border-4 !absolute !-right-2 transition-colors duration-300",
                    isLocked ? "!bg-slate-800 !border-slate-600" :
                        isAlternative ? "!bg-orange-100 !border-orange-300" :
                            isCompleted ? "!bg-emerald-500 !border-emerald-200" :
                                "!bg-indigo-600 !border-white shadow-[0_0_10px_rgba(79,70,229,0.6)]"
                )}
            />
        </div>
    );
}
