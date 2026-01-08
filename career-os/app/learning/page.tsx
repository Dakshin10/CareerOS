"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PlayCircle, CheckCircle, Lock } from "lucide-react";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trophy, AlertCircle } from "lucide-react";

export default function LearningPage() {
    const [currentModule, setCurrentModule] = useState<any>(null);
    const [lessons, setLessons] = useState<any[]>([]);
    const [activeLessonIndex, setActiveLessonIndex] = useState(0);
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (abortControllerRef.current) abortControllerRef.current.abort();
        };
    }, []);

    useEffect(() => {
        // Poll for global generation flag from Dashboard
        if (typeof window !== 'undefined' && localStorage.getItem("roadmap_generating") === "true") {
            setGenerating(true);
            const interval = setInterval(() => {
                if (localStorage.getItem("roadmap_generating") !== "true") {
                    setGenerating(false);
                    clearInterval(interval);
                    window.location.reload(); // Refresh to load new roadmap
                }
            }, 1000);
            return () => clearInterval(interval);
        }
    }, []);

    // Quiz State
    const [quizOpen, setQuizOpen] = useState(false);
    const [quizLoading, setQuizLoading] = useState(false);
    const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [answerStatus, setAnswerStatus] = useState<'correct' | 'incorrect' | null>(null);

    const searchParams = useSearchParams();

    useEffect(() => {
        const initializeRoadmap = async () => {
            // Load roadmap and completion state
            const storedRoadmap = localStorage.getItem("careerRoadmap");
            const storedCompleted = localStorage.getItem("completedLessons");
            const storedRole = localStorage.getItem("profile_role"); // From Onboarding

            if (storedCompleted) setCompletedLessons(JSON.parse(storedCompleted));

            // A. Roadmap Exists: Load it
            if (storedRoadmap) {
                try {
                    const roadmap = JSON.parse(storedRoadmap);
                    loadModule(roadmap);
                } catch (e) {
                    console.error("Error parsing roadmap for learning", e);
                    setLoading(false);
                }
            }
            // B. No Roadmap but Valid Profile: Auto-Generate
            else if (storedRole) {
                setLoading(true);
                try {
                    console.log("Auto-generating roadmap for:", storedRole);
                    // Call Path Builder Agent
                    const response = await fetch('/api/agents/path-builder', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            profile: {
                                githubParams: { language: "TypeScript" },
                                quizParams: { interest: storedRole }
                            },
                            targetRole: storedRole
                        })
                    });

                    if (!response.ok) throw new Error("Agent failed");
                    const pathData = await response.json();

                    // Save and Load
                    const roadmap = Array.isArray(pathData) ? pathData : [];
                    localStorage.setItem("careerRoadmap", JSON.stringify(roadmap));
                    // Also ensure target role matches in legacy key if needed
                    localStorage.setItem("careerTargetRole", storedRole);

                    loadModule(roadmap);

                } catch (error) {
                    console.error("Auto-generation failed", error);
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };

        initializeRoadmap();
    }, [searchParams]);

    const loadModule = (roadmap: any[]) => {
        // Allow direct navigation via URL
        const paramId = searchParams.get('moduleId');
        let activeNode = roadmap.find((n: any) => n.id === paramId);

        // Fallback: Find first in-progress, or default to the first node (Level 2)
        if (!activeNode) {
            activeNode = roadmap.find((n: any) => n.status === 'in-progress') || roadmap[0];
        }

        if (activeNode) {
            setCurrentModule(activeNode);
            fetchLessons(activeNode);
        } else {
            setLoading(false);
        }
    };

    const fetchLessons = async (module: any) => {
        // Cancel previous requests
        if (abortControllerRef.current) abortControllerRef.current.abort();
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        setLoading(true);
        // Use the specific topics we added to the roadmap
        const topics = module.topics || [`Intro to ${module.title}`, `Core Concepts`, `Advanced ${module.title}`];
        const role = localStorage.getItem("profile_role") || "General";

        // Check if cached
        const cacheKey = `lessons_v5_${role}_${module.id}`;
        const cached = localStorage.getItem(cacheKey);

        if (cached) {
            setLessons(JSON.parse(cached));
            setLoading(false);
            return;
        }

        // 1. Initialize with Loading Placeholders
        const placeholders = topics.map((t: string) => ({
            topic: t,
            isLoading: true,
            title: "Searching...",
            channel: "...",
            duration: "--:--"
        }));
        setLessons(placeholders);
        setLoading(false);

        // 2. Fetch Sequentially (Prevent Browser Blocking/Queueing)
        const updatedLessons = [...placeholders];

        for (let i = 0; i < topics.length; i++) {
            if (signal.aborted) break;
            const topic = topics[i];

            try {
                const res = await fetch('/api/agents/learning-curator', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ topic, role }),
                    signal
                });

                if (!res.ok) throw new Error("Fetch failed");
                const data = await res.json();

                if (signal.aborted) break;

                // Update specific index
                updatedLessons[i] = { topic, ...data, isLoading: false };
                setLessons([...updatedLessons]); // Trigger re-render to show progress

                // Cache partial progress
                localStorage.setItem(cacheKey, JSON.stringify(updatedLessons));

            } catch (error: any) {
                if (error.name === 'AbortError') break;

                console.warn(`Lesson fetch failed for ${topic}`, error);
                updatedLessons[i] = {
                    topic,
                    videoId: "l1EssrLxt7E", title: `Learn ${topic} (Fallback)`, channel: "CareerOS Library", duration: "10:00",
                    isLoading: false
                };
                setLessons([...updatedLessons]);
            }
        }
    };

    const markLessonComplete = (index: number) => {
        const role = localStorage.getItem("profile_role") || "General";
        const lessonId = `${role}_${currentModule.id}_${index}`;
        let updatedCompletedLessons = [...completedLessons];

        if (!completedLessons.includes(lessonId)) {
            updatedCompletedLessons = [...completedLessons, lessonId];
            setCompletedLessons(updatedCompletedLessons);
            localStorage.setItem("completedLessons", JSON.stringify(updatedCompletedLessons));

            // Log activity
            try {
                const today = new Date().toISOString().split('T')[0];
                const activityLog = JSON.parse(localStorage.getItem("learningActivity") || "[]");
                activityLog.push({
                    date: today,
                    duration: 45,
                    topic: activeLesson?.topic,
                    role: role
                });
                localStorage.setItem("learningActivity", JSON.stringify(activityLog));
            } catch (e) {
                console.error("Failed to log activity", e);
            }
        }

        // FIX 2: Check for Level Completion immediately
        const allLessonsCompleted = lessons.every((_, idx) =>
            updatedCompletedLessons.includes(`${role}_${currentModule.id}_${idx}`)
        );

        if (allLessonsCompleted) {
            try {
                const storedRoadmap = localStorage.getItem("careerRoadmap");
                if (storedRoadmap) {
                    const roadmap = JSON.parse(storedRoadmap);
                    const currentIndex = roadmap.findIndex((n: any) => n.id === currentModule.id);

                    if (currentIndex !== -1 && roadmap[currentIndex].status !== 'completed') {
                        // Mark Current Completed
                        roadmap[currentIndex].status = 'completed';

                        // Unlock Next
                        if (currentIndex < roadmap.length - 1) {
                            roadmap[currentIndex + 1].status = 'in-progress';
                        }

                        localStorage.setItem("careerRoadmap", JSON.stringify(roadmap));
                        window.dispatchEvent(new Event("storage"));
                    }
                }
            } catch (e) { console.error("Failed to update roadmap", e); }
        }

        // Auto advance
        if (index < lessons.length - 1) {
            setActiveLessonIndex(index + 1);
        }
    };

    const isLessonCompleted = (index: number) => {
        const role = localStorage.getItem("profile_role") || "General";
        return completedLessons.includes(`${role}_${currentModule.id}_${index}`);
    };

    // Quiz Functions
    const startQuiz = async () => {
        setQuizOpen(true);
        setQuizLoading(true);
        setQuizQuestions([]);
        setScore(0);
        setCurrentQuestionIndex(0);
        setShowResult(false);
        setSelectedAnswer(null);
        setAnswerStatus(null);

        const role = localStorage.getItem("careerTargetRole") || "General";
        const topic = activeLesson?.topic || "General Skills";

        try {
            const res = await fetch('/api/agents/quiz-master', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, role, level: currentModule?.level })
            });
            const data = await res.json();
            setQuizQuestions(data);
        } catch (e) {
            console.error("Quiz Init Failed", e);
        } finally {
            setQuizLoading(false);
        }
    };

    const handleAnswer = (optionIndex: number) => {
        if (selectedAnswer !== null) return; // Prevent double click

        setSelectedAnswer(optionIndex);
        const isCorrect = optionIndex === quizQuestions[currentQuestionIndex].correctIndex;
        setAnswerStatus(isCorrect ? 'correct' : 'incorrect');

        if (isCorrect) setScore(s => s + 1);

        // Auto advance after short delay
        setTimeout(() => {
            if (currentQuestionIndex < quizQuestions.length - 1) {
                setCurrentQuestionIndex(i => i + 1);
                setSelectedAnswer(null);
                setAnswerStatus(null);
            } else {
                setShowResult(true);

                // CHECK FOR LEVEL COMPLETION
                // We need to check the final score including this last answer
                const finalScore = isCorrect ? score + 1 : score;
                const passed = (finalScore / quizQuestions.length) >= 0.6;

                // Check if all lessons are completed
                const role = localStorage.getItem("careerTargetRole") || "General";
                const allLessonsCompleted = lessons.every((_, idx) =>
                    completedLessons.includes(`${role}_${currentModule.id}_${idx}`)
                );

                if (passed && allLessonsCompleted) {
                    // Update Roadmap
                    try {
                        const storedRoadmap = localStorage.getItem("careerRoadmap");
                        if (storedRoadmap) {
                            const roadmap = JSON.parse(storedRoadmap);
                            const currentIndex = roadmap.findIndex((n: any) => n.id === currentModule.id);

                            if (currentIndex !== -1) {
                                // Mark Current Completed
                                roadmap[currentIndex].status = 'completed';

                                // Unlock Next
                                if (currentIndex < roadmap.length - 1) {
                                    roadmap[currentIndex + 1].status = 'in-progress';
                                }

                                localStorage.setItem("careerRoadmap", JSON.stringify(roadmap));
                                window.dispatchEvent(new Event("storage")); // Notify Dashboard/Roadmap
                            }
                        }
                    } catch (e) { console.error("Failed to update roadmap", e); }
                }
            }
        }, 1500);
    };

    // if (loading) return <div className="p-8 text-center animate-pulse text-muted-foreground">Curating your personalized playlist...</div>;

    // if (!currentModule || lessons.length === 0) {
    //    return <div className="p-8 text-center text-muted-foreground">Please generate a Career Roadmap first to view learning content.</div>;
    // }

    const activeLesson = lessons[activeLessonIndex];

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col md:flex-row animate-in fade-in duration-500">
            {/* Loading Overlay or Empty State */}
            {(loading || generating || !currentModule) ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-4 p-8">
                    {(loading || generating) ? (
                        <>
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p className="text-muted-foreground animate-pulse">
                                {generating ? "Building your AI Roadmap..." : "Curating your personalized playlist..."}
                            </p>
                        </>
                    ) : (
                        <div className="text-center text-muted-foreground">
                            <p className="mb-4">Please generate a Career Roadmap first to view learning content.</p>
                            <Button asChild><a href="/pathway">Go to Roadmap</a></Button>
                        </div>
                    )}
                </div>
            ) : (
                <>
                    {/* Sidebar: Module List */}
                    <div className="w-full md:w-80 border-r bg-muted/10 flex flex-col">
                        <div className="p-4 border-b bg-background/50 backdrop-blur">
                            <h2 className="font-semibold text-lg leading-tight">{currentModule.title}</h2>
                            {/* FIX 1: Show actual count of completed lessons, not just index */}
                            <p className="text-xs text-muted-foreground mt-1">{currentModule.level} • {lessons.filter((_, i) => isLessonCompleted(i)).length}/{lessons.length} Completed</p>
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
                                                (lesson.isLoading) ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" /> :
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
                                    <h1 className="text-2xl font-bold">{activeLesson?.topic}</h1>
                                    <p className="text-muted-foreground">
                                        {activeLesson?.title} • {activeLesson?.channel || "YouTube"}
                                    </p>
                                </div>
                                <div className="space-x-2">
                                    {activeLesson?.videoId && (
                                        <Button variant="outline" size="lg" asChild>
                                            <a href={`https://www.youtube.com/watch?v=${activeLesson.videoId}`} target="_blank" rel="noopener noreferrer">
                                                Open in YouTube
                                            </a>
                                        </Button>
                                    )}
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
                            </div>

                            <div className="space-y-4 pt-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Quiz & Verification</CardTitle>
                                        <CardDescription>Test your knowledge of '{activeLesson?.topic}' to verify this skill.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <Button variant="outline" className="w-full sm:w-auto" onClick={startQuiz}>
                                            Start Skill Quiz
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>

                    {/* Quiz Dialog */}
                    <Dialog open={quizOpen} onOpenChange={setQuizOpen}>
                        <DialogContent className="sm:max-w-lg">
                            <DialogHeader>
                                <DialogTitle>Skill Verification Quiz</DialogTitle>
                                <DialogDescription>Topic: {activeLesson?.topic}</DialogDescription>
                            </DialogHeader>

                            {quizLoading ? (
                                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    <p className="text-sm text-muted-foreground">Generating questions based on your role...</p>
                                </div>
                            ) : showResult ? (
                                <div className="py-8 text-center space-y-4">
                                    <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center">
                                        <Trophy className="h-8 w-8 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">Quiz Completed!</h3>
                                        <p className="text-muted-foreground">You scored {score} out of {quizQuestions.length}</p>
                                    </div>
                                    <Button onClick={() => setQuizOpen(false)} className="w-full">
                                        Return to Learning
                                    </Button>
                                </div>
                            ) : quizQuestions.length > 0 ? (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-xs text-muted-foreground mb-2">
                                        <span>Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
                                        <span>Score: {score}</span>
                                    </div>

                                    <h3 className="text-lg font-medium leading-snug">
                                        {quizQuestions[currentQuestionIndex].question}
                                    </h3>

                                    <div className="space-y-2 mt-4">
                                        {quizQuestions[currentQuestionIndex].options.map((opt: string, idx: number) => {
                                            let btnClass = "justify-start text-left h-auto py-3";
                                            if (selectedAnswer !== null) {
                                                if (idx === quizQuestions[currentQuestionIndex].correctIndex) btnClass += " bg-emerald-100 text-emerald-900 hover:bg-emerald-100 border-emerald-500";
                                                else if (idx === selectedAnswer) btnClass += " bg-red-100 text-red-900 border-red-500";
                                                else btnClass += " opacity-50";
                                            }

                                            return (
                                                <Button
                                                    key={idx}
                                                    variant="outline"
                                                    className={`w-full ${btnClass}`}
                                                    onClick={() => handleAnswer(idx)}
                                                    disabled={selectedAnswer !== null}
                                                >
                                                    <div className="flex items-center w-full">
                                                        <span className="w-6 h-6 rounded-full border text-xs flex items-center justify-center mr-3 shrink-0">
                                                            {String.fromCharCode(65 + idx)}
                                                        </span>
                                                        {opt}
                                                    </div>
                                                </Button>
                                            );
                                        })}
                                    </div>

                                    {selectedAnswer !== null && (
                                        <div className={`text-sm p-3 rounded-md mt-4 ${answerStatus === 'correct' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                            <span className="font-semibold">{answerStatus === 'correct' ? 'Correct!' : 'Incorrect.'}</span>
                                            <span className="ml-1">{quizQuestions[currentQuestionIndex].explanation}</span>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="py-8 text-center text-red-500">
                                    <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                                    Failed to load quiz. Please try again.
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}

