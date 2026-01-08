"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Loader2, FileText, CheckCircle, AlertTriangle, Download } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

export default function ResumeBuilderPage() {
    const { user, profile } = useAuth();
    const [jobDescription, setJobDescription] = useState('Software Engineer'); // Default to trigger generic optimization if empty
    const [isGenerating, setIsGenerating] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [realProfile, setRealProfile] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [showExperience, setShowExperience] = useState(true);

    // Edit Handlers
    const updateRootField = (field: string, value: any) => {
        setRealProfile((prev: any) => ({ ...prev, [field]: value }));
    };

    // Hydrate Real Data
    useEffect(() => {
        if (!user) return;

        // 1. Basic Info
        const location = localStorage.getItem("profile_location") || "India";
        const role = localStorage.getItem("profile_role") || "Software Engineer";
        const storedName = localStorage.getItem("userName") || profile?.name || "Learner";

        // 2. Projects (From Skill Demos)
        // Aggregate all verified projects across levels, ensuring uniqueness
        let allProjects: any[] = [];
        const uniqueTitles = new Set();
        const demoStorageKeys = Object.keys(localStorage).filter(k => k.startsWith("skillDemos_"));

        demoStorageKeys.forEach(key => {
            try {
                const demos = JSON.parse(localStorage.getItem(key) || "[]");
                demos.forEach((p: any) => {
                    // Only add verified projects that we haven't seen before
                    if (p.status === 'verified' && !uniqueTitles.has(p.title)) {
                        uniqueTitles.add(p.title);
                        allProjects.push({
                            name: p.title,
                            description: p.description,
                            points: p.deliverables || ["Completed verification task"]
                        });
                    }
                });
            } catch (e) { }
        });

        // 3. Skills (From Roadmap/Verified)
        // Simplification: pulling from verified counts or generic role skills if empty
        const derivedSkills = ["JavaScript", "React", "Problem Solving", role]; // Minimal fallback

        const userProfile = {
            name: storedName,
            email: user.email,
            phone: "+91 98765 43210", // Placeholder if not in auth
            location: location,
            links: ["github.com/learner", "linkedin.com/in/learner"],
            summary: `Aspiring ${role} with a strong foundation in modern technologies.`,
            skills: derivedSkills,
            experience: [], // Juniors often have 0 exp, but we can add an "Internship" if they have Level 3+
            projects: allProjects.length > 0 ? allProjects : [{ name: "CareerOS Capstone", description: "Built a career management suite.", points: ["Integrated AI Agents", "Full Stack Architecture"] }],
            education: [
                { degree: "Bachelor of Technology", institution: "Tech University", year: "2025" }
            ]
        };

        setRealProfile(userProfile);
    }, [user, profile]);

    const handleGenerate = async () => {
        if (!realProfile) return;
        setIsGenerating(true);
        try {
            // Filter experience if toggle is off
            const finalProfile = {
                ...realProfile,
                experience: showExperience ? realProfile.experience : []
            };

            const response = await fetch('/api/agents/ats-resume', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userProfile: finalProfile,
                    jobDescription
                })
            });
            const data = await response.json();
            setResult(data);
        } catch (error) {
            console.error("Generation failed", error);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">AI Resume Builder</h1>
                    <p className="text-muted-foreground">Optimize your resume for any job description using our ATS Agent.</p>
                </div>
                {realProfile && (
                    <Button variant="outline" onClick={() => setIsEditing(true)}>
                        Edit Profile Data
                    </Button>
                )}
            </div>

            {/* Edit Dialog */}
            {isEditing && realProfile && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                        <CardHeader>
                            <CardTitle>Edit Resume Data</CardTitle>
                            <CardDescription>Update your information before generation.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Personal Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Full Name</Label>
                                    <Input value={realProfile.name} onChange={(e) => updateRootField('name', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Email</Label>
                                    <Input value={realProfile.email} onChange={(e) => updateRootField('email', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Phone</Label>
                                    <Input value={realProfile.phone} onChange={(e) => updateRootField('phone', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Location</Label>
                                    <Input value={realProfile.location} onChange={(e) => updateRootField('location', e.target.value)} />
                                </div>
                            </div>

                            {/* Links */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>GitHub URL</Label>
                                    <Input
                                        value={realProfile.links?.[0] || ""}
                                        onChange={(e) => {
                                            const newLinks = [...(realProfile.links || [])];
                                            newLinks[0] = e.target.value;
                                            updateRootField('links', newLinks);
                                        }}
                                        placeholder="github.com/username"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>LinkedIn URL</Label>
                                    <Input
                                        value={realProfile.links?.[1] || ""}
                                        onChange={(e) => {
                                            const newLinks = [...(realProfile.links || [])];
                                            newLinks[1] = e.target.value;
                                            updateRootField('links', newLinks);
                                        }}
                                        placeholder="linkedin.com/in/username"
                                    />
                                </div>
                            </div>

                            {/* Skills */}
                            <div className="space-y-2">
                                <Label>Skills (Comma separated)</Label>
                                <Input
                                    value={realProfile.skills.join(", ")}
                                    onChange={(e) => updateRootField('skills', e.target.value.split(",").map((s: string) => s.trim()))}
                                />
                            </div>

                            {/* Experience */}
                            <div className="space-y-4 border-t pt-4">
                                <div className="flex items-center justify-between">
                                    <Label className="text-lg font-semibold">Experience</Label>
                                    <div className="flex items-center space-x-2">
                                        <Label htmlFor="show-experience" className="text-sm text-muted-foreground">Include in Resume</Label>
                                        <input
                                            id="show-experience"
                                            type="checkbox"
                                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                            checked={showExperience}
                                            onChange={(e) => setShowExperience(e.target.checked)}
                                        />
                                    </div>
                                </div>

                                {showExperience && (
                                    <>
                                        {(realProfile.experience || []).length === 0 && (
                                            <Button variant="outline" size="sm" onClick={() => updateRootField('experience', [{ role: "Role", company: "Company", year: "2024" }])}>
                                                + Add Experience
                                            </Button>
                                        )}
                                        {(realProfile.experience || []).map((exp: any, i: number) => (
                                            <div key={i} className="grid grid-cols-3 gap-2 p-2 border rounded relative group">
                                                <Input value={exp.role} placeholder="Role" onChange={(e) => {
                                                    const newExp = [...realProfile.experience];
                                                    newExp[i].role = e.target.value;
                                                    updateRootField('experience', newExp);
                                                }} />
                                                <Input value={exp.company} placeholder="Company" onChange={(e) => {
                                                    const newExp = [...realProfile.experience];
                                                    newExp[i].company = e.target.value;
                                                    updateRootField('experience', newExp);
                                                }} />
                                                <div className="flex gap-1">
                                                    <Input value={exp.year} placeholder="Year" onChange={(e) => {
                                                        const newExp = [...realProfile.experience];
                                                        newExp[i].year = e.target.value;
                                                        updateRootField('experience', newExp);
                                                    }} />
                                                    <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => {
                                                        const newExp = realProfile.experience.filter((_: any, idx: number) => idx !== i);
                                                        updateRootField('experience', newExp);
                                                    }}>
                                                        X
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </>
                                )}
                            </div>

                            {/* Projects */}
                            <div className="space-y-2 border-t pt-4">
                                <Label className="text-lg font-semibold">Top 3 Projects</Label>
                                {[0, 1, 2].map((i) => (
                                    <div key={i} className="space-y-2 p-2 border rounded bg-muted/20">
                                        <div className="flex justify-between">
                                            <Label className="text-xs uppercase text-muted-foreground">Project {i + 1}</Label>
                                        </div>
                                        <Input
                                            placeholder="Project Name"
                                            value={realProfile.projects[i]?.name || ""}
                                            onChange={(e) => {
                                                const newProjects = [...realProfile.projects];
                                                if (!newProjects[i]) newProjects[i] = { points: [] };
                                                newProjects[i].name = e.target.value;
                                                updateRootField('projects', newProjects);
                                            }}
                                        />
                                        <Textarea
                                            placeholder="Short Description"
                                            className="h-16"
                                            value={realProfile.projects[i]?.description || ""}
                                            onChange={(e) => {
                                                const newProjects = [...realProfile.projects];
                                                if (!newProjects[i]) newProjects[i] = { points: [] };
                                                newProjects[i].description = e.target.value;
                                                updateRootField('projects', newProjects);
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-end gap-2 mt-4 sticky bottom-0 bg-background pt-2 border-t">
                                <Button onClick={() => {
                                    setIsEditing(false);
                                    if (result) handleGenerate(); // Auto-reflect changes
                                }}>Save & Close</Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: Input */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Target Job</CardTitle>
                            <CardDescription>Paste the job description to extract keywords and optimize.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Job Description</Label>
                                <Textarea
                                    placeholder="Paste job description here..."
                                    className="h-64"
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                />
                            </div>
                            <Button
                                onClick={handleGenerate}
                                disabled={isGenerating || !jobDescription}
                                className="w-full"
                            >
                                {isGenerating ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Optimizing Resume...
                                    </>
                                ) : (
                                    <>
                                        <FileText className="mr-2 h-4 w-4" />
                                        Generate Optimized Resume
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* ATS Analysis Card Removed as per user request */}
                </div>

                {/* Right Column: Preview */}
                <div className="space-y-6">
                    <Card className="h-full flex flex-col">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle>Live Preview</CardTitle>
                            {result?.pdfBase64 && (
                                <Button variant="outline" size="sm" asChild>
                                    <a href={`data:application/pdf;base64,${result.pdfBase64}`} download="Optimized_Resume.pdf">
                                        <Download className="mr-2 h-4 w-4" />
                                        Download PDF
                                    </a>
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent className="flex-1 bg-muted/50 p-4 min-h-[600px] flex items-center justify-center rounded-b-lg">
                            {result?.pdfBase64 ? (
                                <iframe
                                    src={`data:application/pdf;base64,${result.pdfBase64}#toolbar=0&navpanes=0`}
                                    className="w-full h-full min-h-[600px] border rounded bg-white shadow-sm"
                                    title="Resume Preview"
                                />
                            ) : (
                                <div className="text-center text-muted-foreground space-y-2">
                                    <FileText className="h-12 w-12 mx-auto opacity-50" />
                                    <p>Resume preview will appear here after optimization.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
