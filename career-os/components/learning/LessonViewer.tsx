"use client";

import { Lesson } from "@/types/career";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ChevronRight, Play, FileText, CheckCircle } from "lucide-react";

interface LessonViewerProps {
    lesson: Lesson;
    onComplete: () => void;
    onNext: () => void;
}

export function LessonViewer({ lesson, onComplete, onNext }: LessonViewerProps) {
    return (
        <Card className="h-full flex flex-col border-none shadow-none">
            <CardHeader>
                <div className="flex items-center gap-2 text-primary mb-2">
                    {lesson.type === 'video' ? <Play className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    <span className="text-sm font-medium uppercase tracking-wider">{lesson.type} Lesson</span>
                </div>
                <CardTitle className="text-2xl">{lesson.title}</CardTitle>
                <div className="text-sm text-muted-foreground">{lesson.duration} • Difficulty: Intermediate</div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
                <div className="prose dark:prose-invert max-w-none">
                    {lesson.type === 'video' ? (
                        <div className="aspect-video w-full bg-black rounded-lg flex items-center justify-center relative group cursor-pointer mb-6">
                            {/* Placeholder for Video Player */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
                                    <Play className="w-8 h-8 text-white ml-1" />
                                </div>
                            </div>
                            <img
                                src={`https://placehold.co/800x450/1e293b/white?text=${encodeURIComponent(lesson.title)}`}
                                alt="Video Thumbnail"
                                className="w-full h-full object-cover rounded-lg opacity-80"
                            />
                        </div>
                    ) : null}

                    <div className="mt-4 space-y-4">
                        <p className="lead text-lg text-muted-foreground">
                            This module introduces the core concepts of {lesson.title}.
                            You will learn practical applications and industry standards.
                        </p>
                        <p>
                            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                        </p>
                        <h3>Key Takeaways</h3>
                        <ul>
                            <li>Understanding the NSQF standards for this role.</li>
                            <li>Practical implementation of skills.</li>
                            <li>Safety and quality guidelines.</li>
                        </ul>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t pt-6">
                <Button variant="outline" onClick={onComplete}>Mark as Complete</Button>
                <Button onClick={onNext} className="gap-2">
                    Next Lesson <ChevronRight className="w-4 h-4" />
                </Button>
            </CardFooter>
        </Card>
    );
}
