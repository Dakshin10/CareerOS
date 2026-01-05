import { NextResponse } from 'next/server';
import { generateProjects } from '@/lib/agents/skill-coach';

export async function POST(req: Request) {
    try {
        const { role, level, topics } = await req.json();

        if (!role || !level) {
            return NextResponse.json({ error: 'Role and Level required' }, { status: 400 });
        }

        const projects = await generateProjects(level, role, topics);
        return NextResponse.json({ projects });
    } catch (error) {
        console.error('Project Gen API Error:', error);
        return NextResponse.json({ error: 'Failed to generate projects' }, { status: 500 });
    }
}
