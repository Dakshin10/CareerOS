import { NextRequest, NextResponse } from 'next/server';
import { profileLearner } from '@/lib/agents/profiler';
import { buildPath } from '@/lib/agents/path-builder';
// import { verifySkill } from '@/lib/agents/skill-coach';
import { findOpportunities } from '@/lib/agents/opportunity-scout';

// Consolidated Route Handler for multiple simple agents
// URL: /api/agents/[agent_type]
export async function POST(req: NextRequest, { params }: { params: Promise<{ agent_type: string }> }) {
    const { agent_type } = await params;
    const body = await req.json();

    try {
        console.log(`[API] Received request for agent: ${agent_type}`);
        // console.log(`[API] Payload:`, JSON.stringify(body).substring(0, 200)); // Log part of payload

        // Validation - ensure body exists
        if (!body) {
            throw new Error("Missing request body");
        }

        let result;
        switch (agent_type) {
            case 'profiler':
                result = await profileLearner(body.githubData, body.quizAnswers);
                break;
            case 'path-builder':
                result = await buildPath(body.profile, body.targetRole);
                break;
            // case 'skill-coach':
            //     result = await verifySkill(body.skill, body.proofUrl, body.proofText);
            //     break;
            case 'opportunity-scout':
                result = await findOpportunities(body.profile, body.skills);
                break;
            default:
                return NextResponse.json({ error: "Invalid agent type" }, { status: 400 });
        }
        return NextResponse.json(result);
    } catch (error) {
        console.error(`Error in ${agent_type}:`, error);
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
