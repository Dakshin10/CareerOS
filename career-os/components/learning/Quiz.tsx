"use client";

import { useState } from "react";
import { QuizQuestion } from "@/types/career";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizProps {
    questions: QuizQuestion[];
    onComplete: (score: number) => void;
}

export function Quiz({ questions, onComplete }: QuizProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);

    const currentQuestion = questions[currentQuestionIndex];

    const handleCheck = () => {
        if (selectedOption === null) return;

        const isCorrect = selectedOption === currentQuestion.correctAnswer;
        if (isCorrect) {
            setScore(score + 1);
        }
        setIsAnswered(true);
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setShowResult(true);
            onComplete(score + (selectedOption === currentQuestion.correctAnswer ? 1 : 0)); // Add last point if correct
        }
    };

    if (showResult) {
        return (
            <Card className="text-center py-10">
                <CardContent>
                    <div className="mb-6 flex justify-center">
                        {score >= questions.length / 2 ? (
                            <CheckCircle2 className="w-16 h-16 text-green-500" />
                        ) : (
                            <XCircle className="w-16 h-16 text-orange-500" />
                        )}
                    </div>
                    <CardTitle className="text-2xl mb-2">Quiz Completed</CardTitle>
                    <p className="text-muted-foreground mb-6">
                        You scored {score} out of {questions.length}
                    </p>
                    <Button onClick={() => window.location.href = '/dashboard'}>Return to Dashboard</Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-none shadow-none">
            <CardHeader>
                <div className="flex justify-between items-center text-sm text-muted-foreground mb-2">
                    <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
                    <span>Score: {score}</span>
                </div>
                <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
            </CardHeader>
            <CardContent>
                <RadioGroup
                    value={selectedOption?.toString()}
                    onValueChange={(val) => !isAnswered && setSelectedOption(parseInt(val))}
                    className="space-y-3"
                >
                    {currentQuestion.options.map((option, index) => {
                        let itemClass = "flex items-center space-x-2 border p-4 rounded-lg cursor-pointer transition-colors";

                        if (isAnswered) {
                            if (index === currentQuestion.correctAnswer) {
                                itemClass += " bg-green-100 border-green-500 dark:bg-green-900/20";
                            } else if (index === selectedOption && index !== currentQuestion.correctAnswer) {
                                itemClass += " bg-red-100 border-red-500 dark:bg-red-900/20";
                            } else {
                                itemClass += " opacity-50";
                            }
                        } else if (selectedOption === index) {
                            itemClass += " border-primary bg-primary/5";
                        } else {
                            itemClass += " hover:bg-muted";
                        }

                        return (
                            <Label
                                key={index}
                                htmlFor={`option-${index}`}
                                className={itemClass}
                            >
                                <RadioGroupItem value={index.toString()} id={`option-${index}`} disabled={isAnswered} />
                                <span>{option}</span>
                                {isAnswered && index === currentQuestion.correctAnswer && (
                                    <CheckCircle2 className="ml-auto w-5 h-5 text-green-600" />
                                )}
                            </Label>
                        );
                    })}
                </RadioGroup>
            </CardContent>
            <CardFooter className="pt-6">
                {!isAnswered ? (
                    <Button className="w-full" onClick={handleCheck} disabled={selectedOption === null}>Check Answer</Button>
                ) : (
                    <Button className="w-full" onClick={handleNext}>
                        {currentQuestionIndex < questions.length - 1 ? "Next Question" : "Finish Quiz"}
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}
