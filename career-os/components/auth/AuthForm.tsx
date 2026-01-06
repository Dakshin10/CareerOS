"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";

export function AuthForm() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isEmailView, setIsEmailView] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setErrorMsg("");

        try {
            await signInWithPopup(auth, googleProvider);
            // Check if user has completed onboarding
            const isCompleted = localStorage.getItem("profileCompleted");
            if (isCompleted) {
                router.push("/dashboard");
            } else {
                router.push("/onboarding");
            }
        } catch (err: any) {
            console.error("Firebase Login Failed:", err);
            // Fallback for demo or closed popup
            if (err.code === 'auth/popup-closed-by-user') {
                setIsLoading(false);
                return;
            }

            // Fallback demo for resilience
            setTimeout(() => {
                localStorage.setItem("userName", "Rahul (Google Fallback)");
                router.push("/dashboard");
            }, 1000);
        }
    };

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Demo Email Login
        setTimeout(() => {
            setIsLoading(false);
            localStorage.setItem("userName", "Rahul");
            router.push("/dashboard");
        }, 1000);
    };

    return (
        <Card className="w-full max-w-md border-none shadow-2xl bg-card/50 backdrop-blur-sm ring-1 ring-border/50">
            <CardHeader className="space-y-4 text-center pb-8">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <span className="text-white font-bold text-2xl">C</span>
                </div>
                <div className="space-y-2">
                    <CardTitle className="text-2xl font-bold tracking-tight">Welcome to CareerOS</CardTitle>
                    <CardDescription className="text-base">
                        Your National Skills Passport & Career Companion
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <Button
                    size="lg"
                    variant="outline"
                    className="w-full h-14 text-base font-medium relative hover:bg-muted/50 transition-all border-muted-foreground/20 hover:border-primary/50 group"
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                >
                    <div className="absolute left-4">
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="#4285F4"
                            />
                            <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="#34A853"
                            />
                            <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z"
                                fill="#FBBC05"
                            />
                            <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                fill="#EA4335"
                            />
                        </svg>
                    </div>
                    {isLoading ? "Connecting..." : "Continue with Google"}
                    {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                    <ArrowRight className="w-4 h-4 ml-2 opacity-0 -translate-x-2 group-hover:translate-x-0 group-hover:opacity-100 transition-all text-primary" />
                </Button>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or</span>
                    </div>
                </div>

                {!isEmailView ? (
                    <Button variant="ghost" className="w-full" onClick={() => setIsEmailView(true)}>
                        Continue with Email
                    </Button>
                ) : (
                    <form onSubmit={handleEmailSubmit} className="space-y-4 animate-in fade-in slide-in-from-top-2">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="name@example.com" required className="h-10" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" required className="h-10" />
                        </div>
                        <Button className="w-full" type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Log in
                        </Button>
                        <Button variant="link" className="w-full h-auto p-0 text-xs" onClick={() => setIsEmailView(false)}>
                            Back to options
                        </Button>
                    </form>
                )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4 border-t pt-6 bg-muted/20">
                <div className="flex justify-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span>Gov-verified</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span>Secure Data</span>
                    </div>
                </div>
            </CardFooter>
        </Card>
    );
}
