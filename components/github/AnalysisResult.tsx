import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, CheckCircle, Code, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AnalysisResult({ result }: { result: any }) {
    if (!result) return null;

    const { skills, consistency, topRepos } = result;

    return (
        <Card className="border-border bg-card text-card-foreground my-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Consistency Column */}
                    <div className="flex flex-col gap-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <Activity className="h-5 w-5 text-primary" />
                            Consistency Score
                        </h3>
                        <div className="bg-background p-4 rounded-lg border border-border">
                            <div className="flex items-end gap-2">
                                <span className="text-4xl font-bold text-foreground">{consistency}%</span>
                                <span className="text-muted-foreground mb-1">/ 100</span>
                            </div>
                            <div className="mt-3 w-full bg-muted h-2 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary"
                                    style={{ width: `${consistency}%` }}
                                />
                            </div>
                            <p className="text-sm text-muted-foreground mt-2">
                                Analyzed based on commit frequency and code quality signals.
                            </p>
                        </div>
                    </div>

                    {/* Skills Column */}
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-emerald-500" />
                                Verified Skills
                            </h3>
                            <a href="/api/profile/export" download target="_blank">
                                <Button variant="outline" size="sm" className="h-8 border-border hover:bg-muted text-muted-foreground">
                                    <Download className="mr-2 h-3 w-3" />
                                    Export JSON
                                </Button>
                            </a>
                        </div>
                        <div className="bg-background p-4 rounded-lg border border-border min-h-[120px]">
                            {skills.length === 0 ? (
                                <p className="text-muted-foreground italic">No skills analyzed yet.</p>
                            ) : (
                                <div className="flex flex-wrap gap-3">
                                    {skills.map((skill: any) => (
                                        <div key={skill.name} className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full border border-border">
                                            <span className="font-medium">{skill.name}</span>
                                            <Badge variant="outline" className={`
                                  ${skill.proficiency >= 80 ? 'text-emerald-500 border-emerald-500' :
                                                    skill.proficiency >= 60 ? 'text-yellow-500 border-yellow-500' : 'text-muted-foreground'}
                              `}>
                                                {skill.proficiency}%
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <p className="text-xs text-muted-foreground mt-4 flex items-center gap-1">
                                <Code className="h-3 w-3" />
                                Extracted from {topRepos?.length || 0} repositories
                            </p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

