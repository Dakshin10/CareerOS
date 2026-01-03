import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Lock, PlayCircle, Clock } from "lucide-react";

const PathwayNode = ({ data }: { data: any }) => {
    const isCompleted = data.status === 'completed';
    const isInProgress = data.status === 'in-progress';
    const isLocked = data.status === 'locked';

    return (
        <div className="w-80">
            <Handle type="target" position={Position.Top} className="!bg-muted-foreground" />

            <Card className={`
        transition-all duration-300 hover:shadow-lg
        ${isCompleted ? 'border-green-500 bg-green-50/50' : ''}
        ${isInProgress ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20' : ''}
        ${isLocked ? 'border-gray-200 bg-gray-50 opacity-80' : ''}
      `}>
                <CardHeader className="pb-3">
                    <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                            <Badge variant={isCompleted ? "default" : isInProgress ? "secondary" : "outline"}
                                className={`
                  mb-2
                  ${isCompleted ? 'bg-green-500 hover:bg-green-600' : ''}
                  ${isInProgress ? 'bg-blue-500 hover:bg-blue-600 text-white' : ''}
                `}
                            >
                                {data.level}
                            </Badge>
                            <CardTitle className="text-base font-bold leading-tight">
                                {data.title}
                            </CardTitle>
                        </div>
                        {isCompleted && <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />}
                        {isInProgress && <PlayCircle className="h-5 w-5 text-blue-500 shrink-0 animate-pulse" />}
                        {isLocked && <Lock className="h-5 w-5 text-muted-foreground shrink-0" />}
                    </div>
                </CardHeader>

                <CardContent className="text-sm">
                    <div className="mb-3 text-muted-foreground">
                        {data.description}
                    </div>

                    {data.duration && (
                        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-white/50 p-2 rounded border">
                            <Clock className="h-3 w-3" />
                            <span>{data.duration}</span>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Handle type="source" position={Position.Bottom} className="!bg-muted-foreground" />
        </div>
    );
};

export default memo(PathwayNode);
