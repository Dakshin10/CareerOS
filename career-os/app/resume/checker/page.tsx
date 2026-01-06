"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { UploadCloud, FileText, CheckCircle, AlertCircle, XCircle, Loader2 } from 'lucide-react';


export default function ATSCheckerPage() {
    const [file, setFile] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);

    const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleAnalyze = async () => {
        if (!file) return;
        setIsAnalyzing(true);

        const formData = new FormData();
        formData.append('resume', file);

        try {
            const response = await fetch('/api/agents/ats-checker', {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            setResult(data);
        } catch (error) {
            console.error("Analysis failed", error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">ATS Resume Checker</h1>
                <p className="text-muted-foreground">Upload your resume to check its ATS compatibility score instantly.</p>
            </div>

            <Card className="border-dashed border-2">
                <CardContent className="p-10 flex flex-col items-center justify-center min-h-[300px] gap-4"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={onDrop}
                >
                    {!file ? (
                        <>
                            <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center">
                                <UploadCloud className="h-10 w-10 text-muted-foreground" />
                            </div>
                            <div className="text-center">
                                <h3 className="text-lg font-semibold">Drag & drop your resume</h3>
                                <p className="text-sm text-muted-foreground mt-1">Supported formats: PDF, DOCX</p>
                            </div>
                            <Button variant="secondary" className="mt-2" onClick={() => document.getElementById('file-upload')?.click()}>
                                Choose File
                            </Button>
                            <input
                                id="file-upload"
                                type="file"
                                className="hidden"
                                accept=".pdf,.docx"
                                onChange={handleFileChange}
                            />
                        </>
                    ) : (
                        <div className="flex flex-col items-center gap-4">
                            <FileText className="h-16 w-16 text-primary" />
                            <div className="text-center">
                                <p className="font-semibold text-lg">{file.name}</p>
                                <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={handleAnalyze} disabled={isAnalyzing}>
                                    {isAnalyzing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
                                </Button>
                                <Button variant="ghost" onClick={() => { setFile(null); setResult(null); }}>
                                    Remove
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {result && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {result.error && (
                        <Card className="col-span-1 md:col-span-3 border-red-500 bg-red-50">
                            <CardHeader>
                                <CardTitle className="text-red-600 flex items-center gap-2">
                                    <AlertCircle className="h-5 w-5" /> Analysis Failed
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-red-600">{result.error}</p>
                            </CardContent>
                        </Card>
                    )}

                    {!result.error && (
                        <>
                            <Card className="col-span-1 md:col-span-3 bg-gradient-to-r from-card to-muted/50">
                                <CardHeader>
                                    <CardTitle className="flex justify-between items-center">
                                        <span>Overall Score</span>
                                        <Badge className={result.score >= 80 ? "bg-green-500 text-lg px-4 py-1" : "bg-yellow-500 text-lg px-4 py-1"}>
                                            {result.score}/100
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Progress value={result.score} className="h-4" />
                                    {result.score < 80 && (
                                        <p className="text-sm text-muted-foreground mt-2">
                                            Your resume needs some improvements to pass most ATS filters.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <CheckCircle className="h-5 w-5 text-green-500" /> Strengths
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2 text-sm">
                                        {(result.strengths || []).map((s: string, i: number) => (
                                            <li key={i} className="flex gap-2">
                                                <span className="text-green-500">✓</span> {s}
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <XCircle className="h-5 w-5 text-red-500" /> Critical Issues
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2 text-sm">
                                        {(result.issues || []).map((s: string, i: number) => (
                                            <li key={i} className="flex gap-2">
                                                <span className="text-red-500">•</span> {s}
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <AlertCircle className="h-5 w-5 text-yellow-500" /> Improvements
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2 text-sm">
                                        {(result.improvements || []).map((s: string, i: number) => (
                                            <li key={i} className="flex gap-2">
                                                <span className="text-yellow-500">→</span> {s}
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
