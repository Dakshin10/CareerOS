import { NextRequest, NextResponse } from "next/server";
import { Opportunity } from "@/types/career";

// Mock data for hackathon
const OPPORTUNITIES: Opportunity[] = [
    {
        id: "1",
        role: "Junior React Developer",
        sector: "Frontend",
        location: "Bangalore (Remote)",
        applyScore: 95,
        source: "LinkedIn",
        link: "#"
    },
    {
        id: "2",
        role: "Node.js Backend Intern",
        sector: "Backend",
        location: "Gurgaon",
        applyScore: 88,
        source: "Internshala",
        link: "#"
    },
    {
        id: "3",
        role: "Full Stack Engineer Trainee",
        sector: "Software",
        location: "Pune",
        applyScore: 75,
        source: "Naukri",
        link: "#"
    },
    {
        id: "4",
        role: "DevOps Associate",
        sector: "Cloud",
        location: "Hyderabad",
        applyScore: 70,
        source: "Unstop",
        link: "#"
    }
];

export async function GET(req: NextRequest) {
    // In a real app, we would match this against the user's vector embeddings
    // For MVP, we filter by simple sector matching or return all with random scores if generic

    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 800));

    return NextResponse.json(OPPORTUNITIES);
}
