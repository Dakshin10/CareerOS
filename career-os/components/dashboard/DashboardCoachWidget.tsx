"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, MessageCircle } from "lucide-react";
import Link from "next/link";

export function DashboardCoachWidget() {
    return (
        <Card className="h-full hover:shadow-md transition-all border-indigo-100 dark:border-indigo-900 bg-gradient-to-b from-indigo-50/50 to-transparent dark:from-indigo-950/20">
            <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                    <Sparkles className="w-4 h-4" />
                    Career Coach
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">Ask me anything about your career path:</p>
                <div className="flex flex-col gap-2">
                    <Button variant="outline" size="sm" className="justify-start h-8 text-xs bg-background/50 hover:bg-white hover:text-indigo-600">
                        Explain my current path
                    </Button>
                    <Button variant="outline" size="sm" className="justify-start h-8 text-xs bg-background/50 hover:bg-white hover:text-indigo-600">
                        Am I job ready?
                    </Button>
                </div>
                <Link href="/guidance" className="block mt-2">
                    <Button className="w-full h-8 text-xs gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
                        <MessageCircle className="w-3 h-3" /> Chat Now
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
}
