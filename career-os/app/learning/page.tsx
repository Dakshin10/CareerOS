"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PlayCircle, CheckCircle, Lock } from "lucide-react";

export default function LearningPage() {
    const [currentModule, setCurrentModule] = useState<any>(null);
    const [lessons, setLessons] = useState<any[]>([]);
    const [activeLessonIndex, setActiveLessonIndex] = useState(0);
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load roadmap and completion state
        const storedRoadmap = localStorage.getItem("careerRoadmap");
        const storedCompleted = localStorage.getItem("completedLessons");

        if (storedCompleted) setCompletedLessons(JSON.parse(storedCompleted));

        if (storedRoadmap) {
            try {
                const roadmap = JSON.parse(storedRoadmap);
                // Find first in-progress, or last completed
                const activeNode = roadmap.find((n: any) => n.status === 'in-progress') || roadmap[roadmap.length - 1];

                if (activeNode) {
                    setCurrentModule(activeNode);
                    fetchLessons(activeNode);
                } else {
                    setLoading(false);
                }
            } catch (e) {
                console.error("Error parsing roadmap for learning", e);
                setLoading(false);
            }
        } else {
            setLoading(false);
        }
    }, []);

    const fetchLessons = async (module: any) => {
        setLoading(true);
        // Use the specific topics we added to the roadmap
        const topics = module.topics || [`Intro to ${module.title}`, `Core Concepts`, `Advanced ${module.title}`];
        const role = localStorage.getItem("careerTargetRole") || "General";

        // Check if we have cached lessons for this module to avoid refetching
        // Use title/role in key to avoid collisions (e.g. Node ID "2" exists for both Data & Web)
        const cacheKey = `lessons_v5_${role}_${module.id}`;
        const cached = localStorage.getItem(cacheKey);

        if (cached) {
            setLessons(JSON.parse(cached));
            setLoading(false);
            return;
        }

        // Fetch concurrently
        const fetchedLessons = await Promise.all(topics.map(async (topic: string) => {
            try {
                const res = await fetch('/api/agents/learning-curator', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic, role })
                });
                if (!res.ok) throw new Error("API Failed");
                const data = await res.json();
                return { topic, ...data };
            } catch (e) {
                // Network error fallback
                return { topic, videoId: "VjBuxM_h87w", title: `Learn ${topic} (Offline Mode)`, channel: "CareerOS", duration: "10:00" };
            }
        }));

        setLessons(fetchedLessons);
        localStorage.setItem(cacheKey, JSON.stringify(fetchedLessons));
        setLoading(false);
    };

    const markLessonComplete = (index: number) => {
        const role = localStorage.getItem("careerTargetRole") || "General";
        const lessonId = `${role}_${currentModule.id}_${index}`;
        if (!completedLessons.includes(lessonId)) {
            const newCompleted = [...completedLessons, lessonId];
            setCompletedLessons(newCompleted);
            localStorage.setItem("completedLessons", JSON.stringify(newCompleted));
        }

        // Auto advance
        if (index < lessons.length - 1) {
            setActiveLessonIndex(index + 1);
        }
    };

    const isLessonCompleted = (index: number) => {
        const role = localStorage.getItem("careerTargetRole") || "General";
        return completedLessons.includes(`${role}_${currentModule.id}_${index}`);
    };

    if (loading) return <div className="p-8 text-center animate-pulse text-muted-foreground">Curating your personalized playlist...</div>;

    if (!currentModule || lessons.length === 0) {
        return <div className="p-8 text-center text-muted-foreground">Please generate a Career Roadmap first to view learning content.</div>;
    }

    const activeLesson = lessons[activeLessonIndex];

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col md:flex-row animate-in fade-in duration-500">
            {/* Sidebar: Module List */}
            <div className="w-full md:w-80 border-r bg-muted/10 flex flex-col">
                <div className="p-4 border-b bg-background/50 backdrop-blur">
                    <h2 className="font-semibold text-lg leading-tight">{currentModule.title}</h2>
                    <p className="text-xs text-muted-foreground mt-1">{currentModule.level} • {activeLessonIndex + 1}/{lessons.length} Completed</p>
                </div>
                <ScrollArea className="flex-1">
                    <div className="p-2 space-y-1">
                        {lessons.map((lesson, i) => {
                            const isCompleted = isLessonCompleted(i);
                            const isActive = i === activeLessonIndex;
                            return (
                                <Button
                                    key={i}
                                    variant={isActive ? "secondary" : "ghost"}
                                    className={`w-full justify-start gap-3 h-auto py-3 px-3 ${isActive ? 'bg-primary/10 hover:bg-primary/20' : ''}`}
                                    onClick={() => setActiveLessonIndex(i)}
                                >
                                    {isCompleted ? <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" /> :
                                        isActive ? <PlayCircle className="h-4 w-4 text-primary animate-pulse shrink-0" /> :
                                            <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />}

                                    <div className="text-left overflow-hidden w-full">
                                        <span className={`block truncate text-sm ${isActive ? 'font-semibold text-primary' : 'text-foreground/80'}`}>
                                            {lesson.topic}
                                        </span>
                                        <span className="text-[10px] text-muted-foreground truncate block">
                                            {lesson.channel || "YouTube"} • {lesson.duration || "10m"}
                                        </span>
                                    </div>
                                </Button>
                            );
                        })}
                    </div>
                </ScrollArea>
            </div>

            {/* Main Content: Player */}
            <div className="flex-1 p-6 overflow-y-auto bg-background">
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* YouTube Embed */}
                    <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                        {activeLesson?.videoId ? (
                            <iframe
                                width="100%"
                                height="100%"
                                src={`https://www.youtube.com/embed/${activeLesson.videoId}?autoplay=1&rel=0`}
                                title={activeLesson.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        ) : (
                            <div className="flex items-center justify-center h-full text-muted-foreground">Video unavailable</div>
                        )}
                    </div>

                    <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                            <h1 className="text-2xl font-bold">{activeLesson?.title || activeLesson?.topic}</h1>
                            <p className="text-muted-foreground">{activeLesson?.channel || "Analysis Pending"}</p>
                        </div>
                        <Button
                            size="lg"
                            onClick={() => markLessonComplete(activeLessonIndex)}
                            className={isLessonCompleted(activeLessonIndex) ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""}
                        >
                            {isLessonCompleted(activeLessonIndex) ? (
                                <>
                                    <CheckCircle className="mr-2 h-5 w-5" /> Completed
                                </>
                            ) : (
                                "Mark as Completed"
                            )}
                        </Button>
                    </div>

                    <div className="space-y-4 pt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Quiz & Verification</CardTitle>
                                <CardDescription>Test your knowledge of '{activeLesson?.topic}' to verify this skill.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button variant="outline" className="w-full sm:w-auto">Start Skill Quiz</Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
