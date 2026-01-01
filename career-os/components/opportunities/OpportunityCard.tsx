import { Opportunity } from "@/types/career";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Building, ExternalLink } from "lucide-react";

export default function OpportunityCard({ job }: { job: Opportunity }) {
    return (
        <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{job.role}</CardTitle>
                    <Badge variant={job.applyScore > 80 ? "default" : "secondary"}>
                        {job.applyScore}% Match
                    </Badge>
                </div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Building className="w-3 h-3" /> {job.sector}
                </p>
            </CardHeader>
            <CardContent className="pb-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <MapPin className="w-4 h-4" /> {job.location}
                </div>
            </CardContent>
            <CardFooter>
                <Button className="w-full" asChild>
                    <a href={job.link} target="_blank" rel="noopener noreferrer">
                        Apply on {job.source} <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                </Button>
            </CardFooter>
        </Card>
    );
}
