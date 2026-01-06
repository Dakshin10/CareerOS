import { NextRequest, NextResponse } from "next/server";
import { findOpportunities } from "@/lib/agents/opportunity-scout";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { profile, skills } = body;

        // Use the Agent to find real opportunities from APIs + AI
        const opportunities = await findOpportunities(profile || {}, skills || []);

        return NextResponse.json(opportunities);
    } catch (error) {
        console.error("Match API Error:", error);
        return NextResponse.json({ error: "Failed to fetch opportunities" }, { status: 500 });
    }
}
