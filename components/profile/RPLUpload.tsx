"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, X, FileText, CheckCircle } from "lucide-react";

export function RPLUpload() {
    const [files, setFiles] = useState<File[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFiles([...files, ...Array.from(e.target.files)]);
        }
    };

    const removeFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recognition of Prior Learning (RPL)</CardTitle>
                <CardDescription>
                    Upload certificates, photos of past work, or recommendation letters to skip entry-level modules.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="rpl-upload">Upload Evidence</Label>
                    <div className="flex gap-2">
                        <Input id="rpl-upload" type="file" multiple onChange={handleFileChange} className="cursor-pointer" />
                    </div>
                </div>

                {files.length > 0 && (
                    <div className="space-y-2">
                        <Label>Selected Files:</Label>
                        <div className="grid gap-2">
                            {files.map((file, index) => (
                                <div key={index} className="flex items-center justify-between p-2 border rounded-md bg-muted/50">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <FileText className="w-4 h-4 flex-shrink-0 text-blue-500" />
                                        <span className="text-sm truncate">{file.name}</span>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => removeFile(index)} className="h-6 w-6">
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-center gap-2 text-green-600 text-sm mt-2">
                            <CheckCircle className="w-4 h-4" />
                            <span>{files.length} documents ready for verification</span>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
