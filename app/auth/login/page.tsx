"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Github } from "lucide-react";
import Image from "next/image";
import Link from 'next/link';

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 dotted-bg">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
            <Card className="w-full max-w-md border-slate-800 bg-slate-900/50 backdrop-blur-xl">
                <CardHeader className="text-center space-y-2">
                    <div className="mx-auto w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl mb-2">
                        C
                    </div>
                    <CardTitle className="text-2xl text-white">Welcome to CareerOS</CardTitle>
                    <CardDescription className="text-slate-400">
                        Your AI-powered passport to a vocational career.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button className="w-full bg-slate-100 text-slate-900 hover:bg-white" size="lg">
                        <Github className="mr-2 h-5 w-5" />
                        Continue with GitHub
                    </Button>
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-800"></span></div>
                        <div className="relative flex justify-center text-xs uppercase"><span className="bg-slate-900 px-2 text-slate-500">Or continue with</span></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Button variant="outline" className="w-full border-slate-700 hover:bg-slate-800 text-white">Google</Button>
                        <Button variant="outline" className="w-full border-slate-700 hover:bg-slate-800 text-white">Email</Button>
                    </div>
                </CardContent>
                <CardFooter className="justify-center">
                    <p className="text-xs text-slate-500">
                        By clicking continue, you agree to our Terms of Service.
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
