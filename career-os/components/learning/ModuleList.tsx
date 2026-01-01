"use client";

import { Module } from "@/types/career";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Lock, PlayCircle, Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface ModuleListProps {
    modules: Module[];
    onSelectModule: (module: Module) => void;
    activeModuleId?: string;
}

export function ModuleList({ modules, onSelectModule, activeModuleId }: ModuleListProps) {
    return (
        <div className="space-y-4">
            {modules.map((module) => {
                const isLocked = module.status === 'locked';
                const isActive = module.id === activeModuleId;

                return (
                    <Card
                        key={module.id}
                        className={`cursor-pointer transition-all hover:shadow-md ${isActive ? 'border-primary ring-1 ring-primary' : ''} ${isLocked ? 'opacity-60 bg-muted' : ''}`}
                        onClick={() => !isLocked && onSelectModule(module)}
                    >
                        <CardHeader className="pb-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <Badge variant={isLocked ? "outline" : "default"} className={module.status === 'completed' ? 'bg-green-600' : ''}>
                                            {isLocked ? <Lock className="w-3 h-3 mr-1" /> : <PlayCircle className="w-3 h-3 mr-1" />}
                                            NSQF L{module.nsqfLevel}
                                        </Badge>
                                        {module.status === 'completed' && <CheckCircle className="w-4 h-4 text-green-600" />}
                                    </div>
                                    <CardTitle className="text-base">{module.title}</CardTitle>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <CardDescription className="line-clamp-2 mb-4">
                                {module.description}
                            </CardDescription>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>{module.progress}% Complete</span>
                                    <span>{module.lessons.length} Lessons</span>
                                </div>
                                <Progress value={module.progress} className="h-2" />
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
