import { AuthForm } from "@/components/auth/AuthForm";

export default function AuthPage() {
    return (
        <div className="flex min-h-screen items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-background to-background dark:from-indigo-950/50 dark:via-background dark:to-background">
            <AuthForm />
        </div>
    );
}
