"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User, Map, LayoutDashboard, Briefcase, Settings, LogOut, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

interface SidebarProps {
    isDrawer?: boolean;
}

export function Sidebar({ isDrawer = false }: SidebarProps) {
    const pathname = usePathname();
    const [userName, setUserName] = useState("Learner");

    useEffect(() => {
        async function loadUser() {
            try {
                const { createClient } = await import("@supabase/supabase-js");
                const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
                const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
                if (!supabaseUrl || !supabaseKey) throw new Error("Supabase credentials missing");

                const supabase = createClient(supabaseUrl, supabaseKey);
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const name = user.user_metadata?.full_name || user.user_metadata?.name || "Learner";
                    setUserName(name);
                } else {
                    const stored = localStorage.getItem("userName");
                    if (stored) setUserName(stored);
                }
            } catch (e) {
                const stored = localStorage.getItem("userName");
                if (stored) setUserName(stored);
            }
        }
        loadUser();
    }, []);

    // Only hide if NOT a drawer AND on strict paths. 
    // If it IS a drawer, we always want to render content (visibility controlled by parent).
    if (!isDrawer && (pathname === "/" || pathname === "/auth" || pathname === "/profile")) return null;

    const links = [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/pathway", label: "My Pathway", icon: Map },
        { href: "/learning", label: "Learning Journey", icon: BookOpen }, // Placeholder for next module
        { href: "/opportunities", label: "Opportunities", icon: Briefcase },
        { href: "/settings", label: "Settings", icon: Settings },
    ];

    return (
        <div className={`${isDrawer ? 'flex w-full h-full border-none' : 'hidden md:flex w-64 border-r fixed left-0 top-0'} flex-col bg-muted/30 h-screen z-40`}>
            <div className="p-6">
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    CareerOS
                </h1>
                <p className="text-xs text-muted-foreground">National Skills Passport</p>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {links.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                        >
                            <Button
                                variant={isActive ? "secondary" : "ghost"}
                                className={`w-full justify-start gap-3 ${isActive ? 'font-semibold' : ''}`}
                            >
                                <Icon className="w-4 h-4" />
                                {label}
                            </Button>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t">
                <div className="flex items-center gap-3 px-2 py-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-green-400 to-blue-500" />
                    <div className="text-sm">
                        <p className="font-medium">{userName}</p>
                        <p className="text-xs text-muted-foreground">Learner ID: 9821</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
