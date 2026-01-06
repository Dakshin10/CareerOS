"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard, Map, BookOpen, Briefcase, Settings,
    LogOut, ChevronLeft, ChevronRight, PieChart, Users,
    FileText, Award, Shield, MonitorPlay, History, Linkedin, Github
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/AuthProvider";
import { getTranslation } from "@/lib/i18n";
// --- NAVIGATION CONFIG ---
const ROLE_NAV_ITEMS = {
    learner: [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/pathway", label: "Career Roadmap", icon: Map },
        { href: "/learning", label: "Learning Journey", icon: BookOpen },
        { href: "/portfolio", label: "Skill Demos", icon: MonitorPlay },
        { href: "/memory", label: "My Memory", icon: History },
        { href: "/github", label: "GitHub Analyzer", icon: Github },
        { href: "/opportunities", label: "Opportunities", icon: Briefcase },
        { href: "/resume/builder", label: "Resume Builder", icon: FileText },
        { href: "/resume/checker", label: "ATS Checker", icon: Shield },
        // LinkedIn Removed
        { href: "/settings", label: "Settings", icon: Settings },
    ],
    trainer: [
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { href: "/students", label: "My Students", icon: Users },
        { href: "/reviews", label: "Demo Reviews", icon: FileText },
        { href: "/reports", label: "Performance Reports", icon: PieChart },
        { href: "/settings", label: "Settings", icon: Settings },
    ],
    admin: [
        { href: "/admin", label: "Admin Console", icon: Shield },
        { href: "/analytics", label: "National Analytics", icon: PieChart },
        { href: "/nsqf", label: "NSQF Catalog", icon: Award },
        { href: "/users", label: "User Management", icon: Users },
        { href: "/settings", label: "Settings", icon: Settings },
    ]
};

interface SidebarProps {
    isExpanded?: boolean;
    toggleSidebar?: () => void;
    isMobile?: boolean; // If true, simpler layout without collapse button
    isDrawer?: boolean; // Legacy prop compat, treat as Mobile
}

export function Sidebar({ isExpanded = true, toggleSidebar, isMobile = false, isDrawer = false }: SidebarProps) {
    const pathname = usePathname();
    const { profile, isLoading, signOut } = useAuth();
    // const { isConnected, isConnecting, connect } = useLinkedIn();
    const [showAgentModal, setShowAgentModal] = useState(false);

    // Default to learner if loading or no profile
    const userRole = profile?.role || "learner";
    const userName = profile?.name || "Guest";
    const userAvatar = profile?.avatar_url;

    // Resolve effective mobile state
    const effectiveMobile = isMobile || isDrawer;

    // Hide sidebar on Onboarding page
    if (pathname === '/onboarding') return null;

    // --- LOCALIZATION ---
    // In a real app we'd use a context, but here we read from LS to maintain prototype speed
    // We use a small forceUpdate hack or just rely on re-renders when route changes
    // ideally, a context provider would wrap the app.
    // For now, let's just read it.
    let lang = "English";
    if (typeof window !== 'undefined') {
        lang = localStorage.getItem("profile_language") || "English";
    }
    const { sidebar: t } = getTranslation(lang);

    // Filter out Settings from main nav, we will add it manually at bottom
    // We need to map the static config to the translated labels dynamically
    const baseItems = (ROLE_NAV_ITEMS[userRole as keyof typeof ROLE_NAV_ITEMS] || ROLE_NAV_ITEMS.learner);

    const navItems = baseItems
        .filter(item => item.label !== "Settings")
        .map(item => {
            // Map the static label to the translation key
            // This is a bit fragile but works for this fixed list
            let label = item.label;
            if (item.label === "Dashboard" || item.label === "Overview") label = t.dashboard;
            if (item.label === "Career Roadmap") label = t.roadmap;
            if (item.label === "Learning Journey") label = t.learning;
            if (item.label === "Skill Demos") label = t.portfolio;
            if (item.label === "My Memory") label = t.memory;
            if (item.label === "Opportunities") label = t.opportunities;
            if (item.label === "Resume Builder") label = t.resume;
            if (item.label === "ATS Checker") label = t.ats;
            // Admin/Trainer items left as fallback for now or mapped similarly
            return { ...item, label };
        });

    return (
        <div className={`flex flex-col h-full bg-slate-950/50 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 z-40 ${effectiveMobile ? 'w-full' : ''}`}>

            {/* HEADER */}
            <div className={`h-16 flex items-center ${isExpanded ? 'justify-between px-4' : 'justify-center'} border-b border-border/50 shrink-0`}>
                {isExpanded ? (
                    <div id="tour-sidebar-logo" className="flex items-center gap-2 overflow-hidden transition-all">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shrink-0">
                            C
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold tracking-tight text-sm whitespace-nowrap">CareerOS</span>
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">National Passport</span>
                        </div>
                    </div>
                ) : (
                    <div id="tour-sidebar-logo" className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shrink-0">
                        C
                    </div>
                )}

                {/* Collapse Toggle (Desktop Only) */}
                {!effectiveMobile && (
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:bg-muted" onClick={toggleSidebar}>
                        {isExpanded ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                )}
            </div>

            {/* NAV ITEMS */}
            <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto scrollbar-hide">
                <TooltipProvider delayDuration={0}>
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <div key={item.href}>
                                {isExpanded ? (
                                    <Link href={item.href}>
                                        <Button
                                            id={`tour-nav-${item.href.substring(1).replace(/\//g, '-')}`}
                                            variant={isActive ? "secondary" : "ghost"}
                                            className={`w-full justify-start gap-3 mb-1 ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 font-semibold shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                                            <span className="truncate">
                                                {item.label}
                                            </span>
                                        </Button>
                                    </Link>
                                ) : (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Link href={item.href} className="flex justify-center">
                                                <Button
                                                    id={`tour-nav-${item.href.substring(1).replace(/\//g, '-')}-collapsed`}
                                                    variant={isActive ? "secondary" : "ghost"}
                                                    size="icon"
                                                    className={`h-10 w-10 mb-1 ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300' : 'text-muted-foreground'}`}
                                                >
                                                    <Icon className="w-4 h-4" />
                                                </Button>
                                            </Link>
                                        </TooltipTrigger>
                                        <TooltipContent side="right" className="font-medium bg-foreground text-background">
                                            {item.label}
                                        </TooltipContent>
                                    </Tooltip>
                                )}
                            </div>
                        );
                    })}
                </TooltipProvider>
            </nav>

            {/* BOTTOM ACTIONS (Settings & Sign Out) */}
            <div className="p-2 border-t border-border/50 shrink-0 space-y-1">
                <TooltipProvider delayDuration={0}>
                    {/* Settings */}
                    {isExpanded ? (
                        <Link href="/settings">
                            <Button id="tour-nav-settings" variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground">
                                <Settings className="w-4 h-4" />
                                <span className="truncate">{t.settings}</span>
                            </Button>
                        </Link>
                    ) : (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link href="/settings" className="flex justify-center">
                                    <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground">
                                        <Settings className="w-4 h-4" />
                                    </Button>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right">{t.settings}</TooltipContent>
                        </Tooltip>
                    )}

                    {/* Sign Out */}
                    {isExpanded ? (
                        <Button variant="ghost" className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30" onClick={() => signOut()}>
                            <LogOut className="w-4 h-4" />
                            <span className="truncate">{t.signout}</span>
                        </Button>
                    ) : (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-10 w-10 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30" onClick={() => signOut()}>
                                    <LogOut className="w-4 h-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="right">{t.signout}</TooltipContent>
                        </Tooltip>
                    )}
                </TooltipProvider>
            </div>

            {/* FOOTER - USER PROFILE */}
            <div className={`p-4 border-t border-border/50 ${!isExpanded && 'flex justify-center'}`}>
                {isExpanded ? (
                    <Link href="/profile" className="flex items-center gap-3 w-full p-2 -mx-2 rounded-md hover:bg-accent transition-colors group">
                        <Avatar className="h-9 w-9 border-2 border-background shadow-sm group-hover:border-primary/50 transition-colors">
                            {userAvatar && <AvatarImage src={userAvatar} />}
                            <AvatarFallback className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white text-xs">
                                {userName.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 overflow-hidden text-left">
                            <p className="text-sm font-medium truncate group-hover:text-primary transition-colors uppercase">{isLoading ? "Loading..." : userName}</p>
                            <p className="text-xs text-muted-foreground truncate capitalize">{userRole}</p>
                        </div>
                    </Link>
                ) : (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link href="/profile">
                                    <Avatar className="h-9 w-9 border-2 border-background cursor-pointer hover:ring-2 hover:ring-ring transition-all">
                                        {userAvatar && <AvatarImage src={userAvatar} />}
                                        <AvatarFallback className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white text-xs">
                                            {userName.substring(0, 2).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                <p className="font-bold">{userName}</p>
                                <p className="text-xs opacity-70 capitalize">{userRole}</p>
                                <p className="text-xs text-indigo-400 mt-1">Click to view profile</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
            </div>

            {/* <LinkedInAgentModal isOpen={showAgentModal} onClose={() => setShowAgentModal(false)} /> */}
        </div>
    );
}
