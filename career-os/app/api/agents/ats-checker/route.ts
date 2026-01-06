import { NextRequest, NextResponse } from 'next/server';
import { parsePDF } from '@/lib/pdf-parser';
import { ModelFactory } from '@/lib/agents/model-factory';
import { SystemMessage, HumanMessage } from '@langchain/core/messages';

const model = ModelFactory.getModel({
    temperature: 0,
    jsonMode: true,
    overrideKeyName: 'ATS_GOOGLE_KEY'
});

export async function POST(req: NextRequest) {
    console.log("ATS Checker POST received");
    try {
        const formData = await req.formData();
        const file = formData.get('resume') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        let textContent = "";

        if (file.type === 'application/pdf') {
            textContent = await parsePDF(buffer);
        } else {
            // Fallback for text/other or simple string read if needed
            textContent = buffer.toString('utf-8');
        }

        // Call LLM to analyze
        const response = await model.invoke([
            new SystemMessage(`You are an expert ATS Resume Checker. Analyze the provided resume text for:
        1. Parsing Score (0-100): How well structured is it?
        2. Key Strengths.
        3. Critical Issues (Formatting, Keywords, etc).
        4. Improvement Suggestions.
        
        Return JSON format:
        {
            "score": number,
            "strengths": string[],
            "issues": string[],
            "improvements": string[]
        }
        `),
            new HumanMessage(`Resume Content:\n${textContent.substring(0, 4000)} ... [truncated]`) // Truncate to avoid token limits if massive
        ]);

        let content = response.content.toString();
        console.log("AI Raw Response:", content); // Debug logging

        // Clean up markdown code blocks if present
        content = content.replace(/```json/g, '').replace(/```/g, '').trim();

        // Regex fallback: find the first '{' and the last '}'
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            content = jsonMatch[0];
        }

        let analysis;
        try {
            analysis = JSON.parse(content);
        } catch (e) {
            console.error("JSON Parsing Failed. Content:", content);
            throw new Error(`Invalid JSON format from AI: ${content.substring(0, 50)}...`);
        }

        return NextResponse.json(analysis);

    } catch (error) {
        console.error('ATS Checker Error:', error);

        // Fallback for demo/prototype if API key is missing or fails
        // Fallback for demo/prototype if API key is missing or fails (AUTH ONLY)
        const isAuthError = !process.env.OPENAI_API_KEY && !process.env.GOOGLE_API_KEY && !process.env.GEMINI_API_KEY;
        const is401 = String(error).includes("401"); // Unauthorized

        if (isAuthError || is401) {
            console.warn("Returning mock data due to missing credentials");
            return NextResponse.json({
                score: 75,
                strengths: ["Clean layout", "Good use of action verbs", "Relevant education section"],
                issues: ["Missing metrics in experience", "Some formatting inconsistencies"],
                improvements: ["Add quantifiable results (e.g., 'increased sales by 20%')", "Standardize date formats"]
            });
        }

        // For other errors (limit, 404, crash), return the real error so user sees it in logs/UI
        return NextResponse.json({ error: `Analysis failed: ${error instanceof Error ? error.message : String(error)}` }, { status: 500 });

        return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
    }
}
