"use client";


import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PlayCircle, CheckCircle, Lock } from "lucide-react";

export default function LearningPage() {
    const [currentModule, setCurrentModule] = useState<any>(null);
    const [lessons, setLessons] = useState<string[]>([]);

    useEffect(() => {
        const storedRoadmap = localStorage.getItem("careerRoadmap");
        if (storedRoadmap) {
            try {
                const roadmap = JSON.parse(storedRoadmap);
                // Find first in-progress, or last completed
                const activeNode = roadmap.find((n: any) => n.status === 'in-progress') || roadmap[roadmap.length - 1];

                if (activeNode) {
                    setCurrentModule(activeNode);
                    // Generate pseudo-lessons based on title
                    const title = activeNode.title || "Module";
                    setLessons([
                        `Introduction to ${title}`,
                        `Core Concepts of ${title}`,
                        `Hands-on: ${title} in Practice`,
                        `Advanced Techniques`,
                        `Project Work: ${title}`
                    ]);
                }
            } catch (e) {
                console.error("Error parsing roadmap for learning", e);
            }
        }
    }, []);

    if (!currentModule) {
        return <div className="p-8 text-center text-muted-foreground">Please generate a Career Roadmap first to view learning content.</div>;
    }

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col md:flex-row animate-in fade-in duration-500">
            {/* Sidebar: Module List */}
            <div className="w-full md:w-80 border-r bg-muted/10 flex flex-col">
                <div className="p-4 border-b">
                    <h2 className="font-semibold text-lg">{currentModule.title}</h2>
                    <p className="text-xs text-muted-foreground">{currentModule.level} • Module 1/5</p>
                </div>
                <ScrollArea className="flex-1">
                    <div className="p-4 space-y-2">
                        {lessons.map((lesson, i) => (
                            <Button key={i} variant={i === 2 ? "secondary" : "ghost"} className="w-full justify-start gap-2 h-auto py-3">
                                {i < 2 ? <CheckCircle className="h-4 w-4 text-green-500" /> :
                                    i === 2 ? <PlayCircle className="h-4 w-4 text-primary animate-pulse" /> :
                                        <Lock className="h-4 w-4 text-muted-foreground/50" />}
                                <div className="text-left overflow-hidden">
                                    <span className={`block truncate ${i === 2 && 'font-bold text-primary'}`}>{lesson}</span>
                                    <span className="text-xs text-muted-foreground">15 mins</span>
                                </div>
                            </Button>
                        ))}
                    </div>
                </ScrollArea>
            </div>

            {/* Main Content: Player */}
            <div className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="aspect-video bg-black rounded-lg flex items-center justify-center text-white relative overflow-hidden group">
                        {/* Mock Video Player */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
                            <h1 className="text-2xl font-bold">Lesson 3: {lessons[2]}</h1>
                        </div>
                        <PlayCircle className="h-16 w-16 opacity-80 group-hover:scale-110 transition-transform cursor-pointer" />
                    </div>

                    <div className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Lesson Resources</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button variant="link" className="h-auto p-0">Download Source Code</Button><br />
                                <Button variant="link" className="h-auto p-0">Documentation: {currentModule.title}</Button>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Quiz</CardTitle>
                                <CardDescription>Test your knowledge to unlock the next module.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button>Start Quiz (5 Questions)</Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
