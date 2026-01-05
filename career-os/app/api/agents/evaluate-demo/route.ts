import { NextResponse } from 'next/server';
import { evaluateProject } from '@/lib/agents/skill-coach';
import { db } from '@vercel/postgres';

export async function POST(req: Request) {
    try {
        const { project, files, learnerId } = await req.json();

        if (!project || !files || files.length === 0) {
            return NextResponse.json({ error: 'Project and Files required' }, { status: 400 });
        }

        // 1. AI Evaluation
        console.log("DEBUG: Checking OpenAI Key...", process.env.OPENAI_API_KEY ? "Present" : "Missing");
        const result = await evaluateProject(project, files);

        // 2. Save to DB (Disabled for local dev speed)
        /*
        if (process.env.POSTGRES_URL) {
            try {
                await db.sql`
                    INSERT INTO skill_demos (learner_id, project_title, skill_name, score, ai_feedback, verified, nsqf_level)
                    VALUES (
                        ${learnerId || '00000000-0000-0000-0000-000000000000'}, 
                        ${project.title}, 
                        'Project Demo', 
                        ${result.score}, 
                        ${result.feedback}, 
                        ${result.score >= 80}, 
                        ${project.level || 0}
                    );
                `;
            } catch (dbError) {
                console.warn("DB Save failed:", dbError);
            }
        }
        */

        return NextResponse.json(result);
    } catch (error) {
        console.error('Project Eval API Error:', error);
        return NextResponse.json({ error: 'Failed to evaluate project' }, { status: 500 });
    }
}
