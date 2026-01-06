"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CheckCircle2, FileText, Image as ImageIcon, Video, ExternalLink, MoreVertical, Clock, AlertTriangle } from "lucide-react";
import Image from "next/image";

export type DemoStatus = "verified" | "pending" | "improvement" | "draft";
export type DemoType = "image" | "video" | "document" | "link";

export interface SkillDemo {
    id: string;
    title: string;
    description: string;
    skillTags: string[];
    roadmapLevel: string; // e.g. "L4 Junior"
    status: DemoStatus;
    type: DemoType;
    thumbnailUrl?: string; // For images/videos
    fileUrl?: string;
    submittedAt: string;
    aiScore?: number; // 0-100
    trainerFeedback?: string;
}

interface SkillDemoCardProps {
    demo: SkillDemo;
}

const statusConfig = {
    verified: { label: "Verified", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 },
    pending: { label: "In Review", color: "bg-amber-500/10 text-amber-500 border-amber-500/20", icon: Clock },
    improvement: { label: "Needs Fix", color: "bg-red-500/10 text-red-500 border-red-500/20", icon: AlertTriangle },
    draft: { label: "Draft", color: "bg-slate-500/10 text-slate-500 border-slate-500/20", icon: FileText },
};

const typeIcons = {
    image: ImageIcon,
    video: Video,
    document: FileText,
    link: ExternalLink
};

export function SkillDemoCard({ demo }: SkillDemoCardProps) {
    const StatusIcon = statusConfig[demo.status].icon;
    const TypeIcon = typeIcons[demo.type];

    return (
        <Dialog>
            <DialogTrigger asChild>
                <div className="group relative overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-all cursor-pointer">
                    {/* Thumbnail Area */}
                    <div className="relative h-32 w-full bg-muted/50 overflow-hidden">
                        {demo.thumbnailUrl ? (
                            <img
                                src={demo.thumbnailUrl}
                                alt={demo.title}
                                className="w-full h-full object-cover transition-transform group-hover:scale-105"
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-muted-foreground/30">
                                <TypeIcon className="w-12 h-12" />
                            </div>
                        )}
                        <div className="absolute top-2 right-2">
                            <Badge variant="outline" className={`bg-background/80 backdrop-blur ${statusConfig[demo.status].color} border`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {statusConfig[demo.status].label}
                            </Badge>
                        </div>
                        <div className="absolute bottom-2 left-2">
                            <Badge variant="secondary" className="text-[10px] bg-background/80 backdrop-blur">
                                {demo.roadmapLevel}
                            </Badge>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold leading-tight line-clamp-1">{demo.title}</h3>
                            <TypeIcon className="w-4 h-4 text-muted-foreground shrink-0" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {demo.description}
                        </p>

                        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                            <span>{new Date(demo.submittedAt).toLocaleDateString()}</span>
                            {demo.aiScore && (
                                <span className={`font-mono font-bold ${demo.aiScore > 80 ? 'text-emerald-500' : 'text-amber-500'}`}>
                                    AI: {demo.aiScore}/100
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </DialogTrigger>

            {/* DETAIL MODAL */}
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <Badge variant="outline">{demo.roadmapLevel}</Badge>
                        <span>•</span>
                        <span className="capitalize">{demo.type} Demo</span>
                    </div>
                    <DialogTitle className="text-xl">{demo.title}</DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    {/* Left: Preview */}
                    <div className="space-y-4">
                        <div className="aspect-video rounded-lg bg-muted border flex items-center justify-center overflow-hidden relative">
                            {demo.thumbnailUrl ? (
                                <img src={demo.thumbnailUrl} alt={demo.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-center p-8">
                                    <TypeIcon className="w-16 h-16 mx-auto text-muted-foreground/20 mb-2" />
                                    <p className="text-muted-foreground text-sm">No preview available</p>
                                </div>
                            )}
                            {/* Overlay Action */}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity">
                                <Button variant="secondary" size="sm">
                                    <ExternalLink className="w-4 h-4 mr-2" />
                                    Open File
                                </Button>
                            </div>
                        </div>

                        {demo.aiScore && (
                            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-800 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">AI Evaluation</span>
                                    <Badge className={demo.aiScore > 80 ? "bg-emerald-500" : "bg-amber-500"}>{demo.aiScore}/100</Badge>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 text-xs">
                                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                        <span>Skills detected successfully</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs">
                                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                        <span>Relevance to {demo.roadmapLevel}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Details */}
                    <div className="space-y-4">
                        <div>
                            <h4 className="text-sm font-medium mb-1">Description</h4>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {demo.description}
                            </p>
                        </div>

                        <div>
                            <h4 className="text-sm font-medium mb-2">Skills Demonstrated</h4>
                            <div className="flex flex-wrap gap-2">
                                {demo.skillTags.map(skill => (
                                    <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                                ))}
                            </div>
                        </div>

                        {demo.trainerFeedback && (
                            <div className="p-3 bg-muted rounded-lg border">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Trainer Feedback</h4>
                                <p className="text-sm italic">"{demo.trainerFeedback}"</p>
                            </div>
                        )}

                        <div className="pt-4 flex items-center gap-3">
                            <Button className="w-full">Edit Demo</Button>
                            <Button variant="outline" className="w-full text-destructive hover:text-destructive">Delete</Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
