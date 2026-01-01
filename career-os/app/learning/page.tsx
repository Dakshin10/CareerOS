"use client";

import { useState } from "react";
import { Module, Lesson } from "@/types/career";
import { ModuleList } from "@/components/learning/ModuleList";
import { LessonViewer } from "@/components/learning/LessonViewer";
import { Quiz } from "@/components/learning/Quiz";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

// MOCK DATA
const MOCK_MODULES: Module[] = [
    {
        id: "m1",
        title: "Introduction to Web Development",
        description: "Learn how the internet works, HTTP basics, and setting up your dev environment.",
        nsqfLevel: 3,
        status: "completed",
        progress: 100,
        lessons: [] // Abstracted for brevity
    },
    {
        id: "m2",
        title: "Frontend Engineering Fundamentals",
        description: "Master HTML5, CSS3, and modern JavaScript (ES6+). Build responsive layouts.",
        nsqfLevel: 4,
        status: "in-progress",
        progress: 35,
        lessons: [
            {
                id: "l1",
                title: "HTML5 Semantic Structure",
                type: "text",
                duration: "10 mins",
                completed: true,
                content: "Content..."
            },
            {
                id: "l2",
                title: "CSS Grid & Flexbox",
                type: "video",
                duration: "25 mins",
                completed: false,
                content: "Video..."
            },
            {
                id: "l3",
                title: "JavaScript Basics Quiz",
                type: "quiz",
                duration: "15 mins",
                completed: false,
                quiz: [
                    {
                        id: "q1",
                        question: "Which keyword is used to declare a constant in JavaScript?",
                        options: ["var", "let", "const", "fixed"],
                        correctAnswer: 2
                    },
                    {
                        id: "q2",
                        question: "What does DOM stand for?",
                        options: ["Document Object Model", "Data Object Mode", "Digital Ordinance Map", "None"],
                        correctAnswer: 0
                    }
                ]
            }
        ]
    },
    {
        id: "m3",
        title: "React.js & State Management",
        description: "Component-based architecture, Hooks, and Redux/Zustand.",
        nsqfLevel: 5,
        status: "locked",
        progress: 0,
        lessons: []
    }
];

export default function LearningPage() {
    const [activeModule, setActiveModule] = useState<Module>(MOCK_MODULES[1]);
    const [activeLessonIndex, setActiveLessonIndex] = useState(0);
    const [viewingQuiz, setViewingQuiz] = useState(false);

    const activeLesson = activeModule.lessons[activeLessonIndex];

    const handleLessonComplete = () => {
        // In a real app, this would call an API
        if (activeLessonIndex < activeModule.lessons.length - 1) {
            setActiveLessonIndex(activeLessonIndex + 1);
            setViewingQuiz(false);
        } else {
            alert("Module Completed!");
        }
    };

    const handleNext = () => {
        if (activeLesson.type === 'quiz') {
            setViewingQuiz(true);
        } else {
            handleLessonComplete();
        }
    };

    return (
        <div className="container py-6 max-w-[1600px]">
            <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-100px)]">
                {/* Left Sidebar: Modules */}
                <div className="w-full md:w-1/3 lg:w-1/4 space-y-4 overflow-y-auto pr-2">
                    <div>
                        <h1 className="text-2xl font-bold mb-1">Learning Journey</h1>
                        <p className="text-muted-foreground text-sm">Full Stack Developer • NSQF L4</p>
                    </div>

                    <ModuleList
                        modules={MOCK_MODULES}
                        activeModuleId={activeModule.id}
                        onSelectModule={(m) => {
                            setActiveModule(m);
                            setActiveLessonIndex(0);
                            setViewingQuiz(false);
                        }}
                    />
                </div>

                {/* Main Content: Lesson Player */}
                <div className="flex-1 bg-card rounded-xl border shadow-sm overflow-hidden flex flex-col">
                    {activeModule.status === 'locked' ? (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                            This module is locked. Complete previous modules to unlock.
                        </div>
                    ) : viewingQuiz && activeLesson.type === 'quiz' && activeLesson.quiz ? (
                        <div className="p-6 h-full overflow-y-auto">
                            <Quiz
                                questions={activeLesson.quiz}
                                onComplete={(score) => {
                                    alert(`Quiz finished! Score: ${score}`);
                                    handleLessonComplete();
                                }}
                            />
                        </div>
                    ) : activeLesson ? (
                        <LessonViewer
                            lesson={activeLesson}
                            onComplete={handleLessonComplete}
                            onNext={handleNext}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8">
                            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 animate-pulse">
                                <Sparkles className="w-8 h-8 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold mb-2">Module Complete!</h2>
                            <p className="text-muted-foreground mb-6">Great job completing "{activeModule.title}". You are one step closer to your goal.</p>
                            <Button onClick={() => {
                                // Logic to unlock next module would go here
                                alert("Proceeding to next module logic...");
                            }}>
                                Continue Journey
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
