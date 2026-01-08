"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { CheckCircle, Lock, Upload, ShieldCheck, Play, FileCode, Loader2, AlertCircle, FileIcon, Trash2, RotateCw } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface Project {
    title: string;
    description: string;
    deliverables: string[];
    rubric: any;
    status?: 'pending' | 'submitted' | 'verified';
    score?: number;
    feedback?: string;
    level?: number;
}

export default function SkillDemosPage() {
    const [activeLevel, setActiveLevel] = useState("3");
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState("Learner");

    // Submission State
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [uploadFiles, setUploadFiles] = useState<{ name: string, content: string }[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Level Locking State
    const [levelStatus, setLevelStatus] = useState<Record<number, { unlocked: boolean, avgScore: number }>>({
        3: { unlocked: false, avgScore: 0 },
        4: { unlocked: false, avgScore: 0 },
        5: { unlocked: false, avgScore: 0 }
    });

    useEffect(() => {
        // Hydrate & Check Roadmap
        let storedRole = localStorage.getItem("careerTargetRole");
        // Fallback 1: Check Profile Role
        if (!storedRole) storedRole = localStorage.getItem("profile_role");

        const roadmapStr = localStorage.getItem("careerRoadmap");

        // Fallback 2: Infer from Roadmap if exists
        if (!storedRole && roadmapStr) {
            try {
                const nodes = JSON.parse(roadmapStr);
                if (nodes.length > 0 && nodes[0].title) {
                    storedRole = nodes[0].title.replace(" Foundations", "").trim();
                }
            } catch (e) { console.error("Error parsing roadmap for role inference", e); }
        }

        if (storedRole) {
            setRole(storedRole);
            const cachedProjects = localStorage.getItem(`skillDemos_${storedRole}`);

            // Calc stats from cached projects
            let statsMap: Record<number, number> = {};
            if (cachedProjects) {
                const pList: Project[] = JSON.parse(cachedProjects);
                setProjects(pList);
                [3, 4, 5].forEach(lvl => {
                    const lvlProjs = pList.filter(p => p.level === lvl && p.status === 'verified');
                    const avg = lvlProjs.length > 0 ? lvlProjs.reduce((a, b) => a + (b.score || 0), 0) / lvlProjs.length : 0;
                    statsMap[lvl] = avg;
                });

                // Check for Stale/Legacy Projects
                const hasLegacy = pList.some(p => p.title.includes("Fundamentals Project") && p.description.includes("basic proof-of-concept"));
                if (hasLegacy) {
                    generateForLevel(3, storedRole);
                }
            }

            // Check Roadmap for Unlocking (MOVED INSIDE IF to use roadmapStr)
            if (roadmapStr) {
                const nodes = JSON.parse(roadmapStr);
                const newStatus: any = {};

                [3, 4, 5].forEach(lvl => {
                    // Find corresponding node for this level
                    const node = nodes.find((n: any) => {
                        const data = n.data || n;
                        if (!data) return false;

                        const levelStr = (data.level || "").toLowerCase();
                        const titleStr = (data.title || "").toLowerCase();
                        const target = `level ${lvl}`;
                        const targetShort = `l${lvl}`;

                        return levelStr.includes(target) ||
                            titleStr.includes(target) ||
                            levelStr.includes(targetShort) ||
                            (n.id && n.id.toLowerCase() === targetShort);
                    });

                    // Unlock IF node exists AND status is 'completed'
                    const data = node?.data || node;
                    const isCompleted = data?.status === 'completed';

                    newStatus[lvl] = {
                        unlocked: isCompleted,
                        avgScore: statsMap[lvl] || 0
                    };
                });
                setLevelStatus(newStatus);
            }
        }
    }, []);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            const filePromises = files.map(file => {
                return new Promise<{ name: string, content: string }>((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve({
                        name: file.name,
                        content: e.target?.result as string
                    });
                    reader.readAsText(file);
                });
            });
            const newFiles = await Promise.all(filePromises);
            setUploadFiles(prev => [...prev, ...newFiles]);
        }
    };

    const updateLevelStats = (projList: Project[]) => {
        // Re-calc scores only, unlocking is controlled by Roadmap
        setLevelStatus(prev => {
            const next = { ...prev };
            [3, 4, 5].forEach(lvl => {
                const lvlProjs = projList.filter(p => p.level === lvl && p.status === 'verified');
                const avg = lvlProjs.length > 0 ? lvlProjs.reduce((a, b) => a + (b.score || 0), 0) / lvlProjs.length : 0;
                if (next[lvl]) next[lvl].avgScore = avg;
            });
            return next;
        });
    };

    async function generateForLevel(level: number, targetRole: string) {
        setLoading(true);
        try {
            // Extract topics from Roadmap
            const storedRoadmap = localStorage.getItem("careerRoadmap");
            let levelTopics: string[] = [];
            if (storedRoadmap) {
                const nodes = JSON.parse(storedRoadmap);
                levelTopics = nodes
                    .filter((n: any) => n?.data?.label && (n.id?.includes(`l${level}`) || n.data.label.includes(`Level ${level}`)))
                    .map((n: any) => n.data.label);
            }

            const res = await fetch('/api/agents/generate-projects', {
                method: 'POST',
                body: JSON.stringify({ role: targetRole, level, topics: levelTopics })
            });
            const data = await res.json();

            if (data.projects) {
                const newProjects = data.projects.map((p: any) => ({ ...p, status: 'pending', level }));
                // Replace existing projects for this level (Reset)
                const updated = [...projects.filter(p => p.level !== level), ...newProjects];
                setProjects(updated);
                localStorage.setItem(`skillDemos_${targetRole}`, JSON.stringify(updated));
                updateLevelStats(updated);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!selectedProject || uploadFiles.length === 0) return;
        setIsSubmitting(true);
        try {
            const res = await fetch('/api/agents/evaluate-demo', {
                method: 'POST',
                body: JSON.stringify({
                    project: selectedProject,
                    files: uploadFiles,
                    learnerId: "demo-user" // Mock ID
                })
            });
            const result = await res.json();

            // Update Project State
            const updated = projects.map(p => {
                if (p.title === selectedProject.title) {
                    return {
                        ...p,
                        status: result.score >= 80 ? 'verified' : 'pending', // Strict 80% pass
                        score: result.score,
                        feedback: result.feedback,
                        completedAt: result.score >= 80 ? new Date().toISOString() : undefined
                    };
                }
                return p;
            });

            setProjects(updated as Project[]);
            localStorage.setItem(`skillDemos_${role}`, JSON.stringify(updated));
            updateLevelStats(updated as Project[]);
            setSelectedProject(null);
            setUploadFiles([]);

        } catch (e) {
            console.error(e);
            alert("Evaluation failed. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const currentLevelProjects = projects.filter(p => !p.level || p.level === parseInt(activeLevel));
    const isCurrentLevelUnlocked = levelStatus[parseInt(activeLevel)]?.unlocked;

    if (role === "Learner") {
        // ... learner view ...
        return (/* ... unchanged ... */
            <div className="p-8 h-full flex items-center justify-center">
                <Card className="max-w-md w-full text-center">
                    <CardHeader>
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Lock className="w-6 h-6 text-primary" />
                        </div>
                        <CardTitle>Skill Portfolio Locked</CardTitle>
                        <CardDescription>
                            You haven't selected a career path yet. Generate a roadmap to unlock skill demos and projects.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter className="justify-center">
                        <Button asChild>
                            <a href="/pathway">Generate Career Roadmap</a>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div className="space-y-2">
                    <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        Skill Demos
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Build, Submit, Verify. Prove your skills with AI-evaluated mini-projects.
                    </p>
                </div>
                <div className="text-right">
                    <div className="text-sm font-medium text-muted-foreground">Current Role</div>
                    <div className="text-xl font-bold text-white">{role}</div>
                </div>
            </div>

            <Tabs value={activeLevel} onValueChange={setActiveLevel} className="space-y-8">
                <TabsList className="bg-muted/20 border border-white/10 p-1 h-12 w-full justify-start gap-2">
                    {[3, 4, 5].map((lvl) => (
                        <TabsTrigger
                            key={lvl}
                            value={lvl.toString()}
                            className="px-6 h-9 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2"
                        >
                            NSQF Level {lvl}
                            {!levelStatus[lvl]?.unlocked && <Lock className="w-3 h-3 opacity-50" />}
                        </TabsTrigger>
                    ))}
                </TabsList>

                <TabsContent value={activeLevel} className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
                    {/* Status Banner */}
                    <div className="bg-card border rounded-lg p-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                {isCurrentLevelUnlocked ? <span className="text-green-400 flex gap-2"><CheckCircle className="w-5 h-5" /> Level Unlocked</span> : <span className="text-yellow-400 flex gap-2"><Lock className="w-5 h-5" /> Level Locked</span>}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {isCurrentLevelUnlocked
                                    ? "Complete projects with >80% score to earn badges."
                                    : `Complete the Level ${activeLevel} Learning Module in your Roadmap to unlock these projects.`}
                            </p>
                        </div>
                        <div className="text-right flex flex-col items-end gap-1">
                            <div className="text-2xl font-bold font-mono">
                                {Math.round(levelStatus[parseInt(activeLevel)]?.avgScore || 0)}%
                            </div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                Avg Score
                                {isCurrentLevelUnlocked && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-4 w-4 text-muted-foreground hover:text-primary"
                                        title="Regenerate Projects"
                                        onClick={() => {
                                            if (confirm("Regenerate projects? This will reset your current progress for this level.")) {
                                                generateForLevel(parseInt(activeLevel), role);
                                            }
                                        }}
                                    >
                                        <RotateCw className="w-3 h-3" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Projects Grid */}
                    {!isCurrentLevelUnlocked ? (
                        <div className="py-20 text-center space-y-4 border-2 border-dashed border-white/10 rounded-xl bg-muted/5">
                            <Lock className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                            <h3 className="text-xl font-semibold text-muted-foreground">Projects Locked</h3>
                            <p className="text-muted-foreground max-w-md mx-auto">
                                You must complete the <strong>NSQF Level {activeLevel}</strong> module in your Learning Journey to access these projects.
                            </p>
                            <Button asChild variant="outline">
                                <a href="/pathway">Go to Roadmap</a>
                            </Button>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {loading && currentLevelProjects.length === 0 ? (
                                <div className="col-span-full py-20 text-center space-y-4">
                                    <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" />
                                    <p className="text-muted-foreground">Generating projects for your role...</p>
                                </div>
                            ) : currentLevelProjects.length === 0 ? (
                                <div className="col-span-full py-10 text-center">
                                    <Button onClick={() => generateForLevel(parseInt(activeLevel), role)} size="lg">
                                        <Play className="mr-2 h-4 w-4" /> Generate Level {activeLevel} Projects
                                    </Button>
                                </div>
                            ) : currentLevelProjects.map((project, idx) => (
                                <Card key={idx} className={`flex flex-col border-2 transition-all hover:border-primary/50 hover:shadow-lg ${project.status === 'verified' ? 'border-green-500/20 bg-green-500/5' : ''}`}>
                                    <CardHeader>
                                        <div className="flex justify-between items-start mb-2">
                                            <Badge variant="outline" className="font-mono text-[10px] w-fit">PROJECT {idx + 1}</Badge>
                                            {project.status === 'verified' && <Badge className="bg-green-500 hover:bg-green-600 gap-1"><ShieldCheck className="w-3 h-3" /> Verified</Badge>}
                                        </div>
                                        <CardTitle className="leading-snug">{project.title}</CardTitle>
                                        <CardDescription className="line-clamp-3 mt-2 text-xs">
                                            {project.description.substring(0, 120)}...
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex-1 space-y-4">
                                        <div className="bg-muted/30 p-3 rounded-md border border-white/5">
                                            <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2 flex items-center gap-2">
                                                <FileCode className="w-3 h-3" /> Deliverables
                                            </h4>
                                            <ul className="space-y-1">
                                                {project.deliverables?.map((d, i) => (
                                                    <li key={i} className="text-xs flex items-center gap-2 text-slate-300">
                                                        <span className="w-1 h-1 rounded-full bg-slate-500" /> {d}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {project.feedback && (
                                            <div className={`text-sm p-3 rounded border ${project.score! >= 80 ? 'bg-green-500/10 border-green-500/20 text-green-200' : 'bg-red-500/10 border-red-500/20 text-red-200'}`}>
                                                <div className="font-bold mb-1 flex justify-between">
                                                    <span>AI Feedback</span>
                                                    <span>{project.score}/100</span>
                                                </div>
                                                "{project.feedback}"
                                            </div>
                                        )}
                                    </CardContent>
                                    <CardFooter>
                                        <Button
                                            className="w-full gap-2"
                                            variant={project.status === 'verified' ? "outline" : "default"}
                                            onClick={() => setSelectedProject(project)}
                                        >
                                            {project.status === 'verified' ? 'View Submission' : (project.status === 'pending' ? 'Start Project' : 'Try Again')}
                                            {project.status !== 'verified' && <Play className="w-3 h-3" />}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    )}

                </TabsContent>
            </Tabs>

            {/* Submission Dialog */}
            <Dialog open={!!selectedProject} onOpenChange={(open) => {
                if (!open) {
                    setSelectedProject(null);
                    setUploadFiles([]);
                }
            }}>
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>{selectedProject?.title}</DialogTitle>
                        <DialogDescription>
                            Upload your project files (HTML, CSS, JS, Python) for AI grading.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                            <div className="space-y-1">
                                <h4 className="font-semibold text-sm">Description</h4>
                                <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">{selectedProject?.description}</p>
                            </div>
                            <div className="space-y-1">
                                <h4 className="font-semibold text-sm">Required Deliverables</h4>
                                <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-1">
                                    {selectedProject?.deliverables?.map((d, i) => (
                                        <li key={i}>{d}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Upload Project Files</label>
                            <Input
                                type="file"
                                multiple
                                className="cursor-pointer"
                                onChange={handleFileChange}
                                accept=".html,.css,.js,.py,.jsx,.tsx,.json,.md"
                            />

                            {/* File List */}
                            {uploadFiles.length > 0 && (
                                <div className="space-y-2 mt-2">
                                    {uploadFiles.map((f, i) => (
                                        <div key={i} className="flex items-center justify-between p-2 rounded border bg-muted/40 text-xs">
                                            <div className="flex items-center gap-2">
                                                <FileIcon className="w-4 h-4 text-blue-400" />
                                                <span className="font-mono">{f.name}</span>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 text-red-400 hover:text-red-300"
                                                onClick={() => setUploadFiles(uploadFiles.filter((_, idx) => idx !== i))}
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-md flex gap-3 text-xs text-blue-200">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <p>Our AI "Senior Engineer" will analyze your uploaded files against the rubric. Aim for &gt;80% to verify.</p>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setSelectedProject(null)}>Cancel</Button>
                        <Button onClick={handleSubmit} disabled={isSubmitting || uploadFiles.length === 0}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Evaluating...
                                </>
                            ) : (
                                <>
                                    <Upload className="mr-2 h-4 w-4" /> Submit Files
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

