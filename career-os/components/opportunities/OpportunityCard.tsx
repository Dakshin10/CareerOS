"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ExternalLink, MapPin, Building2, Briefcase, CheckCircle2, Bookmark, ArrowUpRight, Ban } from "lucide-react";

export type OpportunityType = "job" | "internship" | "apprenticeship" | "hackathon";

export interface Opportunity {
    id: string;
    title: string;
    company: string;
    type: OpportunityType;
    location: string;
    source: string; // e.g. "LinkedIn", "Indeed"
    applyUrl: string;
    matchScore: number; // 0-100
    matchReason: string;
    skillsMatched: string[];
    postedAt: string;
    description: string;
}

interface OpportunityCardProps {
    opportunity: Opportunity;
    onSave?: (id: string) => void;
    onApply?: (id: string) => void;
}

export function OpportunityCard({ opportunity, onSave, onApply }: OpportunityCardProps) {
    const [showRedirect, setShowRedirect] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [showDetails, setShowDetails] = useState(false);

    const handleApplyClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowRedirect(true);
    };

    const confirmRedirect = () => {
        if (onApply) onApply(opportunity.id);
        window.open(opportunity.applyUrl, "_blank");
        setShowRedirect(false);
    };

    const handleSave = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsSaved(!isSaved);
        if (onSave) onSave(opportunity.id);
    };

    const getScoreColor = (score: number) => {
        if (score >= 90) return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
        if (score >= 70) return "text-indigo-500 bg-indigo-500/10 border-indigo-500/20";
        return "text-amber-500 bg-amber-500/10 border-amber-500/20";
    };

    const getTypeColor = (type: OpportunityType) => {
        switch (type) {
            case "internship": return "bg-purple-500/10 text-purple-600 border-purple-200";
            case "apprenticeship": return "bg-orange-500/10 text-orange-600 border-orange-200";
            case "hackathon": return "bg-pink-500/10 text-pink-600 border-pink-200";
            default: return "bg-blue-500/10 text-blue-600 border-blue-200";
        }
    };

    return (
        <>
            <div
                onClick={() => setShowDetails(true)}
                className="group relative rounded-xl border bg-card text-card-foreground shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col h-full"
            >
                {/* Match Score Badge */}
                <div className="absolute top-3 right-3 z-10">
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-bold ${getScoreColor(opportunity.matchScore)}`}>
                        <CheckCircle2 className="w-3 h-3" />
                        {opportunity.matchScore}% Match
                    </div>
                </div>

                <div className="p-5 flex-1">
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center font-bold text-lg text-muted-foreground uppercase">
                            {opportunity.company.substring(0, 2)}
                        </div>
                    </div>

                    <h3 className="font-bold text-lg leading-tight group-hover:text-indigo-600 transition-colors mb-1">
                        {opportunity.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <Building2 className="w-3.5 h-3.5" />
                        {opportunity.company}
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                        <Badge variant="outline" className={`capitalize ${getTypeColor(opportunity.type)}`}>
                            {opportunity.type}
                        </Badge>
                        <Badge variant="secondary" className="text-xs font-normal bg-muted">
                            <MapPin className="w-3 h-3 mr-1" />
                            {opportunity.location}
                        </Badge>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2">
                        <span className="font-semibold text-foreground">Why: </span>
                        {opportunity.matchReason}
                    </p>
                </div>

                <div className="p-4 border-t bg-muted/20 flex items-center justify-between gap-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        className={`text-muted-foreground hover:text-indigo-600 ${isSaved ? 'text-indigo-600' : ''}`}
                        onClick={handleSave}
                    >
                        <Bookmark className={`w-4 h-4 mr-2 ${isSaved ? 'fill-current' : ''}`} />
                        {isSaved ? "Saved" : "Save"}
                    </Button>

                    <Button size="sm" className="gap-2" onClick={handleApplyClick}>
                        Apply Now
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </div>

            {/* CONFIRMATION DIALOG */}
            <Dialog open={showRedirect} onOpenChange={setShowRedirect}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apply on External Site</DialogTitle>
                        <DialogDescription>
                            You are leaving CareerOS to apply for <strong>{opportunity.title}</strong> at <strong>{opportunity.company}</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg border text-sm text-muted-foreground">
                            <Briefcase className="w-5 h-5" />
                            <span>Source: <strong>{opportunity.source}</strong></span>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowRedirect(false)}>Cancel</Button>
                        <Button onClick={confirmRedirect} className="gap-2">
                            Proceed to Application
                            <ExternalLink className="w-4 h-4" />
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* DETAILS DIALOG */}
            <Dialog open={showDetails} onOpenChange={setShowDetails}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className={getTypeColor(opportunity.type)}>{opportunity.type}</Badge>
                            <span className="text-sm text-muted-foreground">• {opportunity.location}</span>
                        </div>
                        <DialogTitle className="text-2xl">{opportunity.title}</DialogTitle>
                        <DialogDescription className="text-base flex items-center gap-2">
                            <Building2 className="w-4 h-4" /> {opportunity.company}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-3 gap-6 py-4">
                        <div className="col-span-2 space-y-4">
                            <div>
                                <h4 className="font-semibold mb-2 text-sm">Role Description</h4>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {opportunity.description}
                                </p>
                            </div>
                            <div>
                                <h4 className="font-semibold mb-2 text-sm">Matched Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                    {opportunity.skillsMatched.map(skill => (
                                        <Badge key={skill} variant="secondary">{skill}</Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="col-span-1 space-y-4">
                            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-800 rounded-xl space-y-3">
                                <div className="text-center">
                                    <span className="block text-3xl font-bold text-indigo-600 dark:text-indigo-400">{opportunity.matchScore}%</span>
                                    <span className="text-xs font-semibold uppercase text-indigo-500">Match Score</span>
                                </div>
                                <div className="h-px bg-indigo-200/50" />
                                <p className="text-xs text-indigo-700 dark:text-indigo-300 text-center leading-tight">
                                    {opportunity.matchReason}
                                </p>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-2 flex sm:justify-between items-center w-full border-t pt-4">
                        <Button variant="ghost" onClick={() => setShowDetails(false)}>Close</Button>
                        <Button onClick={handleApplyClick} className="w-full sm:w-auto gap-2">
                            Apply on {opportunity.source}
                            <ExternalLink className="w-4 h-4" />
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
