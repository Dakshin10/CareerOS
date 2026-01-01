"use client";

import { useEffect, useState } from "react";
import { Opportunity } from "@/types/career";
import OpportunityCard from "@/components/opportunities/OpportunityCard";
import { Loader2 } from "lucide-react";

export default function OpportunitiesPage() {
    const [jobs, setJobs] = useState<Opportunity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchJobs() {
            try {
                const res = await fetch("/api/opportunities/match");
                const data = await res.json();
                setJobs(data);
            } catch (error) {
                console.error("Failed to fetch jobs", error);
            } finally {
                setLoading(false);
            }
        }

        fetchJobs();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="container py-8 max-w-5xl">
            <h1 className="text-3xl font-bold tracking-tight mb-2">Matched Opportunities</h1>
            <p className="text-muted-foreground mb-8">
                Jobs and internships curated for your NSQF profile.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.map((job) => (
                    <OpportunityCard key={job.id} job={job} />
                ))}
            </div>
        </div>
    );
}
