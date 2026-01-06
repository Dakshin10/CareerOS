import { Handle, Position } from "reactflow";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, GraduationCap } from "lucide-react";

export default function PathwayNode({ data }: { data: any }) {
    return (
        <div className="w-64 shadow-md bg-white dark:bg-zinc-900 rounded-lg border-2 border-primary/20 hover:border-primary transition-colors">
            <Handle type="target" position={Position.Top} className="!bg-primary" />

            <Card className="border-0 shadow-none">
                <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start">
                        <Badge variant="outline" className="mb-2 border-primary text-primary">
                            NSQF L{data.nsqfLevel || "?"}
                        </Badge>
                    </div>
                    <CardTitle className="text-sm font-bold leading-tight">
                        {data.title}
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                    <div className="text-xs text-muted-foreground flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{data.duration}</span>
                        </div>
                        {data.certification && (
                            <div className="flex items-center gap-1">
                                <GraduationCap className="w-3 h-3" />
                                <span>{data.certification}</span>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Handle type="source" position={Position.Bottom} className="!bg-primary" />
        </div>
    );
}
