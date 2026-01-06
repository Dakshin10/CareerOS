import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Sparkles } from "lucide-react"

export function QuickFixes({ fixes }: { fixes: string[] }) {
    if (fixes.length === 0) return null;

    return (
        <Card className="bg-card border-border text-card-foreground">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Quick Fixes
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {fixes.map((fix, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded bg-muted border border-border">
                        <div className="bg-primary/20 p-1 rounded">
                            <ArrowRight className="h-4 w-4 text-primary" />
                        </div>
                        <p className="text-sm text-muted-foreground pt-0.5">{fix}</p>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}

