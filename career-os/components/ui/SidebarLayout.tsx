"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/ui/Sidebar";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { usePathname } from "next/navigation";

interface SidebarLayoutProps {
    children: React.ReactNode;
}

export function SidebarLayout({ children }: SidebarLayoutProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMounted(true);
        const stored = localStorage.getItem("sidebarExpanded");
        if (stored !== null) {
            setIsExpanded(stored === "true");
        }
    }, []);

    const toggleSidebar = () => {
        const newState = !isExpanded;
        setIsExpanded(newState);
        localStorage.setItem("sidebarExpanded", String(newState));
    };

    // --- CONDITIONAL RENDERING ---
    // --- CONDITIONAL RENDERING ---
    // Hide Sidebar on Auth pages, Landing page, and Onboarding
    if (pathname.startsWith("/auth") || pathname === "/" || pathname === "/onboarding") {
        return <div className="min-h-screen bg-background text-foreground">{children}</div>;
    }

    if (!mounted) {
        return <div className="flex min-h-screen bg-background text-foreground">{children}</div>; // Prevent hydration mismatch
    }

    return (
        <div className="flex min-h-screen bg-background text-foreground relative">

            {/* Desktop Sidebar */}
            <div className={`hidden md:block fixed left-0 top-0 h-screen bg-card border-r z-40 transition-all duration-300 ${isExpanded ? 'w-64' : 'w-20'}`}>
                <Sidebar
                    isExpanded={isExpanded}
                    toggleSidebar={toggleSidebar}
                    isMobile={false}
                />
            </div>

            {/* Mobile Sidebar (Drawer) */}
            <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden fixed top-4 left-4 z-50">
                        <Menu className="w-5 h-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-72">
                    <Sidebar
                        isExpanded={true}
                        toggleSidebar={() => setIsMobileOpen(false)}
                        isMobile={true}
                    />
                </SheetContent>
            </Sheet>

            {/* Main Content Area */}
            <div className={`flex-1 transition-all duration-300 ${isExpanded ? 'md:ml-64' : 'md:ml-20'} pb-16 md:pb-0`}>
                {children}
            </div>
        </div>
    );
}
