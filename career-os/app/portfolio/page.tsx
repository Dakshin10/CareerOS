"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Upload, ShieldCheck } from "lucide-react";

const SKILLS = [
    { name: "React.js", status: "verified", score: 92, date: "2 days ago" },
    { name: "TypeScript", status: "verified", score: 88, date: "1 week ago" },
    { name: "Node.js", status: "pending", score: 0, date: "Submitted" },
    { name: "AWS", status: "unverified", score: 0, date: "-" },
];

export default function SkillsPage() {
    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Skill Portfolio</h1>
                    <p className="text-muted-foreground">Upload proofs to verify your skills and unlock badges.</p>
                </div>
                <Button>
                    <Upload className="mr-2 h-4 w-4" /> Upload New Proof
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {SKILLS.map((skill) => (
                    <Card key={skill.name} className={skill.status === 'verified' ? "border-green-500/50 bg-green-50/10" : ""}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="font-bold text-xl">{skill.name}</CardTitle>
                            {skill.status === 'verified' && <ShieldCheck className="h-6 w-6 text-green-500" />}
                        </CardHeader>
                        <CardContent>
                            <div className="mt-4 flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Status</span>
                                <Badge variant={skill.status === 'verified' ? 'default' : 'secondary'} className={skill.status === 'verified' ? "bg-green-500" : ""}>
                                    {skill.status.toUpperCase()}
                                </Badge>
                            </div>
                            {skill.status === 'verified' && (
                                <div className="mt-2 flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">Skill Score</span>
                                    <span className="font-bold text-green-600">{skill.score}/100</span>
                                </div>
                            )}
                        </CardContent>
                        <CardFooter className="text-xs text-muted-foreground">
                            Last updated: {skill.date}
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
