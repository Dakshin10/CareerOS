"use client";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, MapPin } from "lucide-react";
import Link from "next/link";

interface DashboardRecommendationCardProps {
    title: string;
    company: string;
    location: string;
    matchScore: number;
    matchReason: string;
    type: "Job" | "Apprenticeship" | "Internship";
    href?: string;
}

export function DashboardRecommendationCard({
    title,
    company,
    location,
    matchScore,
    matchReason,
    type,
    href = "/opportunities"
}: DashboardRecommendationCardProps) {
    const Content = (
        <Card className="flex flex-col h-full border-none shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-slate-950 dark:to-slate-900 group cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02]">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <div>
                        <Badge variant="outline" className="mb-2 text-xs bg-background group-hover:border-primary/50 transition-colors">{type}</Badge>
                        <CardTitle className="text-base font-bold line-clamp-1 group-hover:text-primary transition-colors">{title}</CardTitle>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <Building2 className="w-3 h-3" /> {company}
                        </p>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-lg font-bold text-green-600 dark:text-green-400">{matchScore}%</span>
                        <span className="text-[10px] uppercase font-bold text-muted-foreground">Match</span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-1 pb-2">
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                    <MapPin className="w-3 h-3" /> {location}
                </div>
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                        Why: {matchReason}
                    </p>
                </div>
            </CardContent>
            <CardFooter className="pt-2">
                <div className="flex gap-2 w-full">
                    <Button className="w-full h-8 text-xs bg-primary hover:bg-primary/90">Apply Now</Button>
                    <Button variant="outline" className="h-8 text-xs">Save</Button>
                </div>
            </CardFooter>
        </Card>
    );

    return <Link href={href} className="block h-full">{Content}</Link>;
}
