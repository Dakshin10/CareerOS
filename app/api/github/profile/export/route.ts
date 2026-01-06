import { auth } from "@/lib/github/auth"
import pool from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
    const session = await auth()
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const client = await pool.connect();
        // Fetch cached skills
        const res = await client.query(`SELECT data FROM skill_analyses WHERE user_id = $1`, [session.user.id]); // id from token sub
        client.release();

        if (res.rows.length === 0) {
            return NextResponse.json({ error: "No analysis found. Please visit profile page first." }, { status: 404 });
        }

        const analysis = res.rows[0].data;

        // Format for CareerOS
        const exportData = {
            career_os_version: "1.0",
            source: "github-analyzer",
            generated_at: new Date().toISOString(),
            candidate: {
                name: session.user.name,
                email: session.user.email,
                github: `https://github.com/${session.user.name?.replace(' ', '')}` // heuristic
            },
            verified_skills: analysis.skills,
            consistency_score: analysis.consistency,
            evidence: analysis.topRepos.map((r: any) => ({
                name: r.name,
                stars: r.stars,
                role: "Owner", // assumed
                skills_demonstrated: r.language
            }))
        };

        return NextResponse.json(exportData);
    } catch (e) {
        return NextResponse.json({ error: "Export failed" }, { status: 500 });
    }
}
