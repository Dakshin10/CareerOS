"use client";

import { useState } from "react";
import { Opportunity, OpportunityCard, OpportunityType } from "@/components/opportunities/OpportunityCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Filter, Briefcase, MapPin, SlidersHorizontal } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// MOCK DATA
const MOCK_OPPS: Opportunity[] = [
    {
        id: "1",
        title: "Junior Frontend Developer",
        company: "TechFlow Solutions",
        type: "job",
        location: "Bangalore (Hybrid)",
        source: "LinkedIn",
        applyUrl: "https://linkedin.com",
        matchScore: 95,
        matchReason: "Matches your L4 Web Dev skills perfectly.",
        skillsMatched: ["React", "TypeScript", "Tailwind CSS"],
        postedAt: "2 days ago",
        description: "We are looking for a passionate Junior Frontend Developer to join our growing team. You will be working on modern web applications using React and Next.js."
    },
    {
        id: "2",
        title: "React Native Intern",
        company: "MobileFirst",
        type: "internship",
        location: "Remote",
        source: "Internshala",
        applyUrl: "https://internshala.com",
        matchScore: 88,
        matchReason: "Good fit for your React foundation.",
        skillsMatched: ["React Native", "JavaScript", "Mobile UI"],
        postedAt: "1 day ago",
        description: "Join us for a 6-month internship to build cross-platform mobile apps. Mentorship provided by senior engineers."
    },
    {
        id: "3",
        title: "Full Stack Apprentice",
        company: "Innovate Hub",
        type: "apprenticeship",
        location: "Pune (On-site)",
        source: "NAPS",
        applyUrl: "https://naps.gov.in",
        matchScore: 75,
        matchReason: "Requires backend skills you are currently learning.",
        skillsMatched: ["Node.js", "Express", "MongoDB"],
        postedAt: "1 week ago",
        description: "A structured apprenticeship program under NAPS. Learn full-stack development while working on real-world projects."
    },
    {
        id: "4",
        title: "AI Hackathon 2026",
        company: "OpenAI Community",
        type: "hackathon",
        location: "Global (Online)",
        source: "Devpost",
        applyUrl: "https://devpost.com",
        matchScore: 92,
        matchReason: "Great for building your 'Skill Demos' portfolio.",
        skillsMatched: ["Python", "AI/ML", "Prototyping"],
        postedAt: "Just now",
        description: "Build the future of agents in this 48-hour global hackathon. Prizes worth $50k and interview opportunities."
    }
];

export default function OpportunitiesPage() {
    const [opportunities, setOpportunities] = useState<Opportunity[]>(MOCK_OPPS);
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState<string>("all");
    const [locationFilter, setLocationFilter] = useState<string>("all");

    const filteredOpps = opportunities.filter(opp => {
        const matchesSearch = opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            opp.company.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = typeFilter === "all" || opp.type === typeFilter;
        // Simple mock location filter
        const matchesLocation = locationFilter === "all" ||
            (locationFilter === "remote" && opp.location.toLowerCase().includes("remote")) ||
            (locationFilter === "onsite" && !opp.location.toLowerCase().includes("remote"));
        return matchesSearch && matchesType && matchesLocation;
    });

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">Opportunities</h1>
                <p className="text-muted-foreground text-lg">
                    Jobs, internships, and hackathons curated for your specific skill profile.
                </p>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row gap-4 p-4 bg-card border rounded-xl shadow-sm sticky top-4 z-30">
                <div className="relative flex-1 md:max-w-md">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search roles, companies, or skills..."
                        className="pl-9 bg-background"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex overflow-x-auto gap-2 flex-1 scrollbar-hide pb-2 md:pb-0">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-[140px] bg-background">
                            <Briefcase className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="job">Jobs</SelectItem>
                            <SelectItem value="internship">Internships</SelectItem>
                            <SelectItem value="apprenticeship">Apprenticeships</SelectItem>
                            <SelectItem value="hackathon">Hackathons</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={locationFilter} onValueChange={setLocationFilter}>
                        <SelectTrigger className="w-[140px] bg-background">
                            <MapPin className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Location" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Any Location</SelectItem>
                            <SelectItem value="remote">Remote Only</SelectItem>
                            <SelectItem value="onsite">On-site / Hybrid</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button variant="outline" className="gap-2 bg-background border-dashed">
                        <SlidersHorizontal className="w-4 h-4" />
                        More Filters
                    </Button>
                </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredOpps.map(opp => (
                    <OpportunityCard
                        key={opp.id}
                        opportunity={opp}
                        onApply={(id) => console.log("Applied", id)}
                    />
                ))}
            </div>

            {filteredOpps.length === 0 && (
                <div className="text-center py-20">
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Briefcase className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium">No opportunities found</h3>
                    <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
                </div>
            )}
        </div>
    );
}
