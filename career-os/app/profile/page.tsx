import { ProfileForm } from "@/components/profile/ProfileForm";

export default function ProfilePage() {
    return (
        <div className="container max-w-2xl py-10">
            <div className="mb-8 space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Tell us about yourself</h1>
                <p className="text-muted-foreground">
                    We'll use this information to generate a personalized career pathway for you.
                </p>
            </div>
            <ProfileForm />
        </div>
    );
}
