"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Map, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

export default function OnboardingFlow() {
    const [step, setStep] = useState(0);
    const router = useRouter();

    const slides = [
        {
            title: "Welcome to CareerOS",
            description: "AI-Powered Navigation used to build your NSQF Vocational Career.",
            icon: <Sparkles className="w-12 h-12 text-blue-500" />,
        },
        {
            title: "Understand NSQF",
            description: "National Skills Qualification Framework (NSQF) organizes qualifications by levels 1-10.",
            icon: <Map className="w-12 h-12 text-green-500" />,
        },
        {
            title: "AI-Generated Pathways",
            description: "We analyze your skills and aspirations to build a personalized roadmap from L2 to L6.",
            icon: <CheckCircle className="w-12 h-12 text-purple-500" />,
        },
    ];

    const handleNext = () => {
        if (step < slides.length - 1) {
            setStep(step + 1);
        } else {
            handleComplete();
        }
    };

    const handleComplete = () => {
        // Redirect to Auth page to capture name
        router.push("/auth");
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background p-6">
            <div className="w-full max-w-md">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="flex flex-col items-center text-center space-y-6"
                    >
                        <div className="p-6 bg-muted rounded-full">
                            {slides[step].icon}
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            {slides[step].title}
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            {slides[step].description}
                        </p>
                    </motion.div>
                </AnimatePresence>

                <div className="mt-12 flex flex-col space-y-4">
                    <Button size="lg" className="w-full" onClick={handleNext}>
                        {step === slides.length - 1 ? "Get Started" : "Next"}
                        <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>

                    {step < slides.length - 1 && (
                        <Button variant="ghost" className="w-full" onClick={handleComplete}>
                            Skip
                        </Button>
                    )}
                </div>

                <div className="mt-8 flex justify-center space-x-2">
                    {slides.map((_, index) => (
                        <div
                            key={index}
                            className={`h-2 w-2 rounded-full transition-colors ${index === step ? "bg-primary" : "bg-muted"
                                }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
