import { GoogleGenerativeAI } from "@google/generative-ai";
import { getRepoReadme } from "./github";
import pool from "./db";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "dummy-key-for-build");

export interface SkillData {
    name: string;
    proficiency: number; // 0-100
    repos: number;
}

export interface AnalysisResult {
    skills: SkillData[];
    consistency: number;
    topRepos: any[]; // Repos with badges
}

export async function analyzeProfileSkills(repos: any[], accessToken: string, userId?: string): Promise<AnalysisResult> {
    // If userId provided, check cache? for now just save after computing.

    // 1. Select top 5 repos by stars/pushed to analyze (to save tokens/time)
    const topRepos = repos.slice(0, 5);

    // 2. Prepare data for Prompt
    // Fetch READMEs in parallel
    const enrichedRepos = await Promise.all(topRepos.map(async (r: any) => {
        const readme = await getRepoReadme(accessToken, r.owner.login, r.name);
        return {
            name: r.name,
            description: r.description,
            language: r.language,
            stars: r.stargazers_count,
            topics: r.topics,
            readme: readme ? readme.substring(0, 3000) : "No README" // Truncate to 3KB to save tokens
        };
    }));

    // Construct prompt
    const repoSummaries = enrichedRepos.map((r: any) =>
        `Repo: ${r.name}
     Desc: ${r.description}
     Lang: ${r.language}
     Stars: ${r.stars}
     Topics: ${r.topics?.join(', ')}
     README Snippet:
     ${r.readme}
     ---`
    ).join("\n");

    const prompt = `
    Analyze the following GitHub repositories to extract "Verified Skills" and a "Consistency Score".
    
    Repos:
    ${repoSummaries}
    
    Task:
    1. Identify key frameworks/languages (React, Next.js, Node, Python, etc.).
    2. Estimate proficiency (0-100%) based on complexity (implied by description/stars - this is a heuristic).
    3. Calculate a "Consistency Score" (0-100) based on repo quality/activity signals.
    
    Output JSON:
    {
      "skills": [{"name": "React", "proficiency": 85, "repos": 2}],
      "consistency": 78
    }
  `;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const systemPrompt = "You are a senior tech recruiter and code analyzer. Output strictly JSON.";
        const completion = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${prompt}` }] }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        });

        const content = completion.response.text();
        const parsedResult = content ? JSON.parse(content) : { skills: [], consistency: 0 };

        const result = {
            skills: parsedResult.skills || [],
            consistency: parsedResult.consistency || 50,
            topRepos: topRepos
        };

        if (userId) {
            // Save to DB asynchronously
            (async () => {
                try {
                    const client = await pool.connect();
                    await client.query(`
                CREATE TABLE IF NOT EXISTS skill_analyses (
                   user_id VARCHAR(255) PRIMARY KEY,
                   data JSONB,
                   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
             `);
                    await client.query(`
                INSERT INTO skill_analyses (user_id, data) VALUES ($1, $2)
                ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = CURRENT_TIMESTAMP
             `, [userId, JSON.stringify(result)]);
                    client.release();
                } catch (e) {
                    console.error("Failed to cache skills", e);
                }
            })();
        }

        return result;
    } catch (error) {
        console.error("AI Analysis failed:", error);
        return { skills: [], consistency: 0, topRepos: [] };
    }
}
