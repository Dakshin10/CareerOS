"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Pin, ChevronDown, CheckCircle2, AlertCircle } from "lucide-react";
import { MemoryItem, MEMORY_ICONS, MEMORY_COLORS, MEMORY_ACCENTS } from "./constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface MemoryCardProps {
    item: MemoryItem;
    onDelete: (id: string) => void;
}

export function MemoryCard({ item, onDelete }: MemoryCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const Icon = MEMORY_ICONS[item.type];
    const colorClass = MEMORY_COLORS[item.type];
    const accentClass = MEMORY_ACCENTS[item.type];

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isDeleting) {
            onDelete(item.id);
        } else {
            setIsDeleting(true);
            setTimeout(() => setIsDeleting(false), 3000); // Reset after 3s
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={cn(
                "rounded-xl border shadow-sm transition-all overflow-hidden cursor-pointer group",
                colorClass,
                isExpanded ? "ring-1 ring-ring/20 shadow-md" : ""
            )}
            onClick={() => setIsExpanded(!isExpanded)}
        >
            <div className="p-4 flex items-start gap-4">
                {/* Icon Column */}
                <div className={cn("p-2 rounded-full bg-background border shadow-sm shrink-0", accentClass)}>
                    <Icon className="w-5 h-5" />
                </div>

                {/* Content Column */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-foreground truncate">{item.title}</h3>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">{item.date}</span>
                    </div>

                    {!isExpanded && (
                        <p className="text-sm text-muted-foreground truncate mt-1">
                            {item.summary}
                        </p>
                    )}

                    {/* AI Indicator (Small) */}
                    <div className="flex items-center gap-2 mt-2">
                        {item.usedByAI && (
                            <div className="flex items-center gap-1 text-[10px] font-medium text-indigo-500 bg-indigo-500/10 px-1.5 py-0.5 rounded-full">
                                <Brain className="w-3 h-3" />
                                Used by AI
                            </div>
                        )}
                        {item.type === "roadmap" && <Badge variant="outline" className="text-[10px] border-blue-200 text-blue-700 bg-blue-50">Roadmap</Badge>}
                        {item.type === "decision" && <Badge variant="outline" className="text-[10px] border-orange-200 text-orange-700 bg-orange-50">Decision</Badge>}
                    </div>
                </div>

                {/* Expand Chevron */}
                <ChevronDown className={cn(
                    "w-4 h-4 text-muted-foreground transition-transform duration-300 mt-1",
                    isExpanded ? "rotate-180" : "group-hover:translate-y-0.5"
                )} />
            </div>

            {/* Expander Content */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden bg-background/50 border-t"
                    >
                        <div className="p-4 pt-2 space-y-4 cursor-auto" onClick={(e) => e.stopPropagation()}>
                            <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Full Details</h4>
                                <p className="text-sm text-foreground leading-relaxed">
                                    {item.summary}
                                </p>
                            </div>

                            {item.metadata && (
                                <div className="grid grid-cols-2 gap-4 bg-muted/30 p-3 rounded-lg border">
                                    {item.metadata.skills && (
                                        <div>
                                            <span className="text-xs text-muted-foreground block mb-1">Skills Involved</span>
                                            <div className="flex flex-wrap gap-1">
                                                {item.metadata.skills.map(s => (
                                                    <span key={s} className="text-xs bg-background border px-1.5 rounded">{s}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    <div className="text-xs">
                                        <span className="text-muted-foreground block mb-1">AI Context</span>
                                        {item.usedByAI ? (
                                            <span className="flex items-center gap-1 text-emerald-600 font-medium"><CheckCircle2 className="w-3 h-3" /> Active in vector store</span>
                                        ) : (
                                            <span className="text-muted-foreground">Not currently referenced</span>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
                                <Button variant="ghost" size="sm" className="h-8 text-muted-foreground">
                                    <Pin className="w-3.5 h-3.5 mr-1.5" />
                                    Pin
                                </Button>
                                <Button
                                    variant={isDeleting ? "destructive" : "outline"}
                                    size="sm"
                                    className={cn("h-8 transition-all w-24", isDeleting ? "bg-red-600 hover:bg-red-700 text-white" : "text-destructive hover:bg-destructive/10 border-destructive/20")}
                                    onClick={handleDelete}
                                >
                                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                                    {isDeleting ? "Confirm" : "Delete"}
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
// Helper component for icon
function Brain({ className }: { className?: string }) {
    return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" /><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" /><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" /></svg>
}
