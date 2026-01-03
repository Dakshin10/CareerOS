"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Loader2, FileText, CheckCircle, AlertTriangle, Download } from 'lucide-react';

// Mock Data for Prototype
const MOCK_PROFILE = {
    name: "Aditya Kumar",
    email: "aditya.k@example.com",
    phone: "+91 98765 43210",
    location: "Bangalore, India",
    links: ["github.com/aditya-k", "linkedin.com/in/aditya-k"],
    summary: "Full Stack Developer with a passion for building scalable web applications. Experienced in React, Node.js, and Cloud technologies.",
    skills: ["React", "Next.js", "TypeScript", "Node.js", "PostgreSQL", "Tailwind CSS"],
    experience: [
        { role: "Junior Developer", company: "TechStart Solutions", startDate: "2023", endDate: "Present", points: ["Built responsive UI components", "Optimized API latency by 20%"] }
    ],
    projects: [
        { name: "CareerOS", description: "AI-powered career navigation platform.", points: ["Implemented LangStream agents", "Integrated GitHub OAuth"] }
    ],
    education: [
        { degree: "B.Tech Computer Science", institution: "IIT Madras", year: "2023" }
    ]
};

export default function ResumeBuilderPage() {
    const [jobDescription, setJobDescription] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            const response = await fetch('/api/agents/ats-resume', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userProfile: MOCK_PROFILE,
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
            </div>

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

                    {result && (
                        <Card>
                            <CardHeader>
                                <CardTitle>ATS Analysis</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="font-medium">ATS Match Score</span>
                                        <span className={result.atsScore >= 80 ? "text-green-500" : "text-yellow-500"}>{result.atsScore}%</span>
                                    </div>
                                    <Progress value={result.atsScore} className="h-2" />
                                </div>

                                <div>
                                    <h4 className="text-sm font-medium mb-2">Missing Keywords Detected</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {/* In a real app, diff keywords. For now, showing extracted. */}
                                        {result.keywords?.slice(0, 5).map((k: string, i: number) => (
                                            <Badge key={i} variant="secondary" className="bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20">
                                                {k}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-medium mb-2">Agent Feedback</h4>
                                    <ul className="space-y-1 text-sm text-muted-foreground">
                                        {result.feedback?.map((f: string, i: number) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <AlertTriangle className="h-4 w-4 text-yellow-500 shrink-0 mt-0.5" />
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    )}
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
