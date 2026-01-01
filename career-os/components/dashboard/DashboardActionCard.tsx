"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LucideIcon, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface DashboardActionCardProps {
    title: string;
    description: string;
    ctaLabel: string;
    icon: LucideIcon;
    colorClass: string;
    href?: string;
    onAction?: () => void;
}

export function DashboardActionCard({
    title,
    description,
    ctaLabel,
    icon: Icon,
    colorClass,
    href,
    onAction
}: DashboardActionCardProps) {
    const Content = (
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 p-5 bg-card rounded-xl border shadow-sm hover:shadow-md transition-all cursor-pointer group h-full">
            <div className={cn("p-3 rounded-xl flex-shrink-0 transition-colors bg-secondary/50 group-hover:bg-primary/10", colorClass)}>
                <Icon className="w-5 h-5" />
            </div>

            <div className="min-w-0 overflow-hidden">
                <h4 className="font-semibold text-sm md:text-base text-foreground group-hover:text-primary transition-colors truncate">{title}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 break-words">{description}</p>
            </div>

            <Button size="sm" variant="ghost" className="gap-2 text-primary group-hover:translate-x-1 transition-transform whitespace-nowrap pl-2 hover:bg-transparent self-center" onClick={onAction}>
                <span className="text-xs font-semibold uppercase tracking-wider hidden sm:inline-block">{ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
            </Button>
        </div>
    );

    if (href) {
        return <Link href={href} className="block">{Content}</Link>;
    }

    return <div onClick={onAction}>{Content}</div>;
}
