"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User, Map, LayoutDashboard, Briefcase } from "lucide-react";

export function BottomNav() {
    const pathname = usePathname();

    if (pathname === "/" || pathname === "/profile") return null;

    const links = [
        { href: "/pathway", label: "Path", icon: Map },
        { href: "/dashboard", label: "Insights", icon: LayoutDashboard },
        { href: "/opportunities", label: "Jobs", icon: Briefcase },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50 md:hidden">
            <div className="flex justify-around items-center h-16">
                {links.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? "text-primary" : "text-muted-foreground"
                                }`}
                        >
                            <Icon className="w-5 h-5" />
                            <span className="text-[10px] font-medium">{label}</span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
