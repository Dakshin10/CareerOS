"use client";

import RoadmapFlow from "@/components/dashboard/RoadmapFlow";

export default function PathwayPage() {
    return (
        <div className="container py-8 max-w-[1600px]">
            <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Your Career Roadmap</h1>
                    <p className="text-muted-foreground">
                        AI-generated NSQF aligned pathways based on your skills.
                    </p>
                </div>
            </div>

            <div className="w-full h-full min-h-[600px]">
                <RoadmapFlow />
            </div>
        </div>
    );
}
