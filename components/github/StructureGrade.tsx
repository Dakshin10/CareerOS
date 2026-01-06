import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react"

interface GradeProps {
    grade: string;
    score: number;
    checks: {
        hasReadme: boolean;
        hasTests: boolean;
        hasGitignore: boolean;
        monoliths: string[];
        layering: boolean;
    };
    fileCount?: number;
    folderCount?: number;
    depth?: number;
}

export function StructureGrade({ grade, score, checks, fileCount, folderCount }: GradeProps) {
    const getColor = (g: string) => {
        if (g === 'A') return 'text-emerald-500';
        if (g === 'B') return 'text-blue-500';
        return 'text-red-500';
    }

    return (
        <Card className="glass-card border-border text-card-foreground">
            <CardHeader className="flex flex-row justify-between items-center pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Structure Health</CardTitle>
                <div className={`text-4xl font-black ${getColor(grade)}`}>{grade}</div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Score</span>
                        <span>{score}/100</span>
                    </div>
                    <div className="w-full bg-muted h-2 rounded-full overflow-hidden border border-border">
                        <div className="bg-primary h-full transition-all duration-500" style={{ width: `${score}%` }} />
                    </div>
                </div>

                {/* Stats Row */}
                {(fileCount !== undefined || folderCount !== undefined) && (
                    <div className="flex items-center gap-4 text-xs text-muted-foreground border-t border-border pt-4">
                        {fileCount !== undefined && <span>📄 {fileCount} Code Files</span>}
                        {folderCount !== undefined && <span>📂 {folderCount} Folders</span>}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-2 text-sm pt-2">
                    <div className="flex items-center gap-2">
                        {checks.hasReadme ? <CheckCircle2 className="text-emerald-500 h-4 w-4" /> : <XCircle className="text-red-500 h-4 w-4" />}
                        <span className="text-foreground">README documentation</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {checks.hasTests ? <CheckCircle2 className="text-emerald-500 h-4 w-4" /> : <XCircle className="text-red-500 h-4 w-4" />}
                        <span className="text-foreground">Tests present</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {checks.hasGitignore ? <CheckCircle2 className="text-emerald-500 h-4 w-4" /> : <XCircle className="text-red-500 h-4 w-4" />}
                        <span className="text-foreground">.gitignore config</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {checks.monoliths.length === 0 ? <CheckCircle2 className="text-emerald-500 h-4 w-4" /> : <AlertTriangle className="text-yellow-500 h-4 w-4" />}
                        <span className="text-foreground">No Monoliths detected</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {checks.layering ? <CheckCircle2 className="text-emerald-500 h-4 w-4" /> : <AlertTriangle className="text-yellow-500 h-4 w-4" />}
                        <span className="text-foreground">Layered Architecture</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

