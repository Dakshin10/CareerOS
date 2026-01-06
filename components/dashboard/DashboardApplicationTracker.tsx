"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";

export function DashboardApplicationTracker() {
    return (
        <Link href="/opportunities/tracker" className="block h-full">
            <Card className="h-full hover:shadow-md transition-all hover:border-primary/20 group cursor-pointer bg-card/50">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold flex items-center gap-2 group-hover:text-primary transition-colors">
                        <Briefcase className="w-4 h-4 text-muted-foreground" />
                        My Applications
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center text-sm">
                        <div className="flex flex-col items-center p-2 bg-background rounded-lg border w-[30%]">
                            <span className="text-xl font-bold">5</span>
                            <span className="text-[10px] text-muted-foreground uppercase">Applied</span>
                        </div>
                        <div className="flex flex-col items-center p-2 bg-background rounded-lg border w-[30%] from-blue-50 to-transparent bg-gradient-to-b border-blue-200">
                            <span className="text-xl font-bold text-blue-600">2</span>
                            <span className="text-[10px] text-muted-foreground uppercase">Interview</span>
                        </div>
                        <div className="flex flex-col items-center p-2 bg-background rounded-lg border w-[30%]">
                            <span className="text-xl font-bold">0</span>
                            <span className="text-[10px] text-muted-foreground uppercase">Offers</span>
                        </div>
                    </div>

                    <div className="bg-muted/30 p-3 rounded-lg text-xs space-y-1">
                        <div className="flex justify-between font-medium">
                            <span>TechCorp India</span>
                            <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200">Interviewing</Badge>
                        </div>
                        <p className="text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Updated 2 hrs ago
                        </p>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
