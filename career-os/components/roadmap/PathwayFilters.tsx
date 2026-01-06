"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Filter, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

export function PathwayFilters() {
    const [duration, setDuration] = useState<string>("all");
    const [mode, setMode] = useState<string>("all");

    return (
        <div className="flex gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 gap-1">
                        <Filter className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Duration
                        </span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Max Duration</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem checked={duration === "6"} onCheckedChange={() => setDuration("6")}>
                        &lt; 6 Months
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem checked={duration === "12"} onCheckedChange={() => setDuration("12")}>
                        &lt; 1 Year
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem checked={duration === "all"} onCheckedChange={() => setDuration("all")}>
                        Any
                    </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 gap-1">
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Mode
                        </span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Learning Mode</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem checked={mode === "online"} onCheckedChange={() => setMode("online")}>
                        Online
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem checked={mode === "offline"} onCheckedChange={() => setMode("offline")}>
                        Offline
                    </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
