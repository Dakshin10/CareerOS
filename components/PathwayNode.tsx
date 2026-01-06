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
        <div className="w-[350px]">
            <Handle type="target" position={Position.Left} className="!bg-primary w-3 h-3 border-2 border-background" />

            <Card className={`
                relative overflow-hidden border-2 transition-all duration-300 hover:shadow-xl hover:scale-105
                ${isCompleted ? 'border-emerald-500/50 bg-emerald-950/20' : ''}
                ${isInProgress ? 'border-blue-500/50 bg-blue-950/20 shadow-blue-500/10 shadow-lg' : ''}
                ${isLocked ? 'border-muted bg-muted/10 opacity-70 grayscale' : ''}
            `}>
                {/* Status Indicator Stripe */}
                <div className={`absolute top-0 left-0 bottom-0 w-1 
                    ${isCompleted ? 'bg-emerald-500' : ''}
                    ${isInProgress ? 'bg-blue-500' : ''}
                    ${isLocked ? 'bg-muted-foreground' : ''}
                `} />

                <CardHeader className="pb-2 pl-6">
                    <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                            <Badge variant="outline" className={`
                                mb-2 uppercase tracking-widest text-[10px]
                                ${isCompleted ? 'text-emerald-400 border-emerald-500/30' : ''}
                                ${isInProgress ? 'text-blue-400 border-blue-500/30 bg-blue-500/10' : ''}
                            `}>
                                {data.level}
                            </Badge>
                            <CardTitle className="text-lg font-bold leading-tight tracking-tight text-slate-100">
                                {data.title}
                            </CardTitle>
                        </div>
                        {isCompleted && <CheckCircle className="h-6 w-6 text-emerald-400 shrink-0 drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]" />}
                        {isInProgress && <PlayCircle className="h-6 w-6 text-blue-400 shrink-0 animate-pulse drop-shadow-[0_0_10px_rgba(96,165,250,0.5)]" />}
                        {isLocked && <Lock className="h-5 w-5 text-slate-600 shrink-0" />}
                    </div>
                </CardHeader>

                <CardContent className="pl-6 text-sm space-y-4">
                    <p className="text-slate-300 leading-relaxed font-medium">
                        {data.description}
                    </p>

                    {/* Topics List */}
                    {data.topics && data.topics.length > 0 && (
                        <div className="bg-slate-950/40 rounded-md p-3 border border-white/10 shadow-inner">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Key Concepts</p>
                            <ul className="grid grid-cols-2 gap-2">
                                {data.topics.map((topic: string, i: number) => (
                                    <li key={i} className="text-xs flex items-center gap-1.5 text-slate-200">
                                        <div className={`h-1.5 w-1.5 rounded-full ${isInProgress ? 'bg-blue-400' : 'bg-slate-600'}`} />
                                        {topic}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {data.duration && (
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-400 border-t border-white/10 pt-3">
                            <Clock className="h-3.5 w-3.5" />
                            <span>Estimated: {data.duration}</span>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Handle type="source" position={Position.Right} className="!bg-white w-3 h-3 border-2 border-slate-900" />
        </div>
    );
};

export default memo(PathwayNode);
