import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Sparkles } from "lucide-react"

export function QuickFixes({ fixes }: { fixes: string[] }) {
    if (fixes.length === 0) return null;

    return (
        <Card className="bg-[#1a1a1a] border-[#333] text-white">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-purple-400" />
                    Quick Fixes
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {fixes.map((fix, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded bg-[#252525] border border-[#333]">
                        <div className="bg-purple-900/30 p-1 rounded">
                            <ArrowRight className="h-4 w-4 text-purple-400" />
                        </div>
                        <p className="text-sm text-gray-300 pt-0.5">{fix}</p>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
