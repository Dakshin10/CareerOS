"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User, onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    profile: UserProfile | null;
    signOut: () => Promise<void>;
}

interface UserProfile {
    name: string;
    email: string;
    avatar_url?: string;
    role: "learner" | "trainer" | "admin";
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: true,
    profile: null,
    signOut: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Firebase Auth Listener
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                await syncProfile(currentUser);

                // Check for Onboarding Status
                // We add a small delay or check path to prevent redirect loops if already on onboarding
                const isCompleted = localStorage.getItem("profileCompleted");
                if (window.location.pathname !== "/onboarding" && !isCompleted) {
                    router.push("/onboarding");
                }
            } else {
                setUser(null);
                setProfile(null);
                // Clear local storage on forceful logout detection
                localStorage.removeItem("userName");
                localStorage.removeItem("careerProfile");
                localStorage.removeItem("userProfile");
                localStorage.removeItem("profileCompleted");
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const syncProfile = async (currentUser: User) => {
        // EXTRACT GOOGLE META
        const googleName = currentUser.displayName;
        const googleAvatar = currentUser.photoURL || "";
        const email = currentUser.email || "";

        // Check user preferences override
        const storedName = localStorage.getItem("userName");

        // Priority: Local Override > Google Name > Email Prefix
        // Note: For first time login, Google Name is preferred.
        // We only use Local Override if it exists and is different from "Learner" (placeholder)
        const finalName = storedName && storedName !== "Learner" ? storedName : (googleName || email.split("@")[0]);

        const newProfile: UserProfile = {
            name: finalName || "User",
            email: email,
            avatar_url: googleAvatar,
            role: "learner", // default
        };

        setProfile(newProfile);

        // Sync back to local storage for persistence across non-context parts (if needed)
        // Only set if not already custom set
        if (!storedName || storedName === "Learner") {
            if (finalName) localStorage.setItem("userName", finalName);
        }
    };

    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
            localStorage.clear();
            router.push("/auth");
        } catch (error) {
            console.error("Logout Error:", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, profile, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}
