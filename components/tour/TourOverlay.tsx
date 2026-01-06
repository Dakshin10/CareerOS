"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, ChevronRight, ChevronLeft } from "lucide-react";
import { createPortal } from "react-dom";

interface TourStep {
    targetId: string;
    title: string;
    description: string;
    placement?: "top" | "bottom" | "left" | "right";
}

interface TourOverlayProps {
    steps: TourStep[];
    isOpen: boolean;
    onComplete: () => void;
    onSkip: () => void;
}

export function TourOverlay({ steps, isOpen, onComplete, onSkip }: TourOverlayProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [rect, setRect] = useState<DOMRect | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        const updateRect = () => {
            const element = document.getElementById(steps[currentStep].targetId);
            if (element) {
                const newRect = element.getBoundingClientRect();
                // Add padding
                setRect({
                    ...newRect,
                    top: newRect.top - 8,
                    left: newRect.left - 8,
                    width: newRect.width + 16,
                    height: newRect.height + 16,
                    bottom: newRect.bottom + 8,
                    right: newRect.right + 8,
                    x: newRect.x - 8,
                    y: newRect.y - 8,
                    toJSON: newRect.toJSON
                });
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        };

        // Initial delay to allow rendering
        setTimeout(updateRect, 500); // Wait for animations
        window.addEventListener('resize', updateRect);
        return () => window.removeEventListener('resize', updateRect);
    }, [currentStep, isOpen, steps]);

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            onComplete();
        }
    };

    const handlePrev = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] overflow-hidden pointer-events-auto">
            {/* Dark Overlay with Hole */}
            <div className="absolute inset-0 bg-black/60 transition-colors duration-500">
                {rect && (
                    <div
                        style={{
                            position: 'absolute',
                            top: rect.top,
                            left: rect.left,
                            width: rect.width,
                            height: rect.height,
                            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5), 0 0 15px rgba(255, 255, 255, 0.3), 0 0 50px rgba(255,255,255,0.1) inset', // Outer glow + Inner fill illusion
                            border: '2px solid white', // White ring
                            borderRadius: '8px',
                            transition: 'all 0.4s ease-in-out',
                            pointerEvents: 'none'
                        }}
                    />
                )}
            </div>

            {/* Tooltip Card */}
            {rect && (
                <div
                    className="absolute flex flex-col transition-all duration-400 ease-in-out"
                    style={{
                        top: rect.bottom + 16, // Default bottom
                        left: rect.left, // Align left by default
                        maxWidth: '320px',
                        width: '100%',
                        zIndex: 101,
                        // Simple containment logic could go here
                        ...(steps[currentStep].placement === 'right' && {
                            top: rect.top,
                            left: rect.right + 16
                        }),
                        ...(steps[currentStep].placement === 'left' && {
                            top: rect.top,
                            left: rect.left - 340 // approx width + margin
                        }),
                        ...(steps[currentStep].placement === 'top' && {
                            top: rect.top - 200, // approx height
                            left: rect.left
                        })
                    }}
                >
                    <Card className="p-4 shadow-2xl border-white/20 bg-white text-slate-900 animate-in fade-in zoom-in-95 duration-300">
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-bold text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded-full">
                                Step {currentStep + 1} of {steps.length}
                            </span>
                            <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-2 opacity-50 hover:opacity-100 hover:bg-slate-100 text-slate-500" onClick={onSkip}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        <h3 className="font-bold text-lg mb-1">{steps[currentStep].title}</h3>
                        <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                            {steps[currentStep].description}
                        </p>

                        <div className="flex justify-between items-center">
                            <div className="flex gap-1">
                                {steps.map((_, i) => (
                                    <div
                                        key={i}
                                        className={`h-1.5 w-1.5 rounded-full transition-colors ${i === currentStep ? 'bg-indigo-600' : 'bg-slate-200'}`}
                                    />
                                ))}
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handlePrev}
                                    disabled={currentStep === 0}
                                    className="h-8 w-8 p-0 border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <Button size="sm" onClick={handleNext} className="h-8 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white">
                                    {currentStep === steps.length - 1 ? "Finish" : "Next"}
                                    {currentStep !== steps.length - 1 && <ChevronRight className="h-3 w-3 ml-1" />}
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>,
        document.body
    );
}
