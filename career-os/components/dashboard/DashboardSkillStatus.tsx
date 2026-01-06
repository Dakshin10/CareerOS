"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, AlertCircle, Camera } from "lucide-react";
import Link from "next/link";

export function DashboardSkillStatus() {
    return (
        <Link href="/profile" className="block h-full">
            <Card className="h-full hover:shadow-md transition-all hover:border-primary/20 group cursor-pointer bg-card/50">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold flex items-center gap-2 group-hover:text-primary transition-colors">
                        <Camera className="w-4 h-4 text-muted-foreground" />
                        Skill Evidence
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-end justify-between">
                        <div>
                            <div className="text-2xl font-bold">8<span className="text-muted-foreground text-sm font-normal">/12</span></div>
                            <p className="text-xs text-muted-foreground">Demos Submitted</p>
                        </div>
                        <div className="h-10 w-10 rounded-full border-4 border-amber-500 border-t-transparent flex items-center justify-center animate-spin-slow">
                            <span className="sr-only">Loading</span>
                        </div>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-lg border border-amber-100 dark:border-amber-900 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">Action Required</p>
                            <p className="text-xs text-amber-700 dark:text-amber-300">Upload "Bricklaying Basics" demo to verify L3 skill.</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
