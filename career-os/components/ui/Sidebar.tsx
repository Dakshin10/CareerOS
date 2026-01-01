"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard, Map, BookOpen, Briefcase, Settings,
    LogOut, ChevronLeft, ChevronRight, PieChart, Users,
    FileText, Award, Shield, MonitorPlay, History
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// --- NAVIGATION CONFIG ---
const ROLE_NAV_ITEMS = {
    learner: [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/pathway", label: "Career Roadmap", icon: Map },
        { href: "/learning", label: "Learning Journey", icon: BookOpen },
        { href: "/portfolio", label: "Skill Demos", icon: MonitorPlay },
        { href: "/memory", label: "My Memory", icon: History },
        { href: "/opportunities", label: "Opportunities", icon: Briefcase },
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
    const [userRole, setUserRole] = useState<"learner" | "trainer" | "admin">("learner");
    const [userName, setUserName] = useState("Learner");

    // Resolve effective mobile state
    const effectiveMobile = isMobile || isDrawer;

    useEffect(() => {
        // Load user info (Mocking role logic for now)
        const storedName = localStorage.getItem("userName");
        if (storedName) setUserName(storedName);

        // Simple logic to switch roles for demo (could be based on localstorage too)
        // const role = localStorage.getItem("userRole") as any;
        // if(role) setUserRole(role);
    }, []);

    const navItems = ROLE_NAV_ITEMS[userRole];

    return (
        <div className={`flex flex-col h-full bg-slate-950/50 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 z-40 ${effectiveMobile ? 'w-full' : ''}`}>

            {/* HEADER */}
            <div className={`h-16 flex items-center ${isExpanded ? 'justify-between px-4' : 'justify-center'} border-b border-border/50`}>
                {isExpanded ? (
                    <div className="flex items-center gap-2 overflow-hidden transition-all">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shrink-0">
                            C
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold tracking-tight text-sm whitespace-nowrap">CareerOS</span>
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">National Passport</span>
                        </div>
                    </div>
                ) : (
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shrink-0">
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
            <nav className="flex-1 py-6 px-2 space-y-2 overflow-y-auto scrollbar-hide">
                <TooltipProvider delayDuration={0}>
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <div key={item.href}>
                                {isExpanded ? (
                                    <Link href={item.href}>
                                        <Button
                                            variant={isActive ? "secondary" : "ghost"}
                                            className={`w-full justify-start gap-3 mb-1 ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 font-semibold shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                                            <span className="truncate">{item.label}</span>
                                        </Button>
                                    </Link>
                                ) : (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Link href={item.href} className="flex justify-center">
                                                <Button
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

            {/* FOOTER - USER PROFILE */}
            <div className={`p-4 border-t border-border/50 ${!isExpanded && 'flex justify-center'}`}>
                {isExpanded ? (
                    <div className="flex items-center gap-3 w-full">
                        <Avatar className="h-9 w-9 border-2 border-background shadow-sm">
                            <AvatarFallback className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white text-xs">
                                {userName.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-medium truncate">{userName}</p>
                            <p className="text-xs text-muted-foreground truncate capitalize">{userRole}</p>
                        </div>
                    </div>
                ) : (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Avatar className="h-9 w-9 border-2 border-background cursor-pointer hover:ring-2 hover:ring-ring transition-all">
                                    <AvatarFallback className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white text-xs">
                                        {userName.substring(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                <p className="font-bold">{userName}</p>
                                <p className="text-xs opacity-70 capitalize">{userRole}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
            </div>
        </div>
    );
}
