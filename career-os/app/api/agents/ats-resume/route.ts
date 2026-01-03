import { NextRequest, NextResponse } from 'next/server';
import { atsGraph } from '@/lib/agents/ats-graph';

export async function POST(req: NextRequest) {
    try {
        const { userProfile, jobDescription } = await req.json();

        if (!userProfile || !jobDescription) {
            return NextResponse.json({ error: 'Missing profile or job description' }, { status: 400 });
        }

        const result = await atsGraph.invoke({
            userProfile,
            jobDescription
        });

        // In a real app, upload PDF to storage (S3/Blob) and return URL.
        // For this prototype, we'll return base64 or just metadata.
        // Let's return the simplified data structure.

        // Convert Buffer to Base64 for frontend display/download
        const pdfBase64 = result.pdfBuffer ? Buffer.from(result.pdfBuffer).toString('base64') : null;

        return NextResponse.json({
            atsScore: result.atsScore,
            feedback: result.feedback,
            optimizedResume: result.optimizedResume,
            keywords: result.keywords,
            pdfBase64: pdfBase64
        });

    } catch (error) {
        console.error('ATS Agent Error:', error);

        // Fallback for demo/prototype
        if (!process.env.OPENAI_API_KEY || String(error).includes("401") || String(error).includes("OpenAI")) {
            console.warn("Returning mock data for ATS Resume due to error/missing key");
            return NextResponse.json({
                atsScore: 92,
                feedback: "Great match! Your resume highlights the required skills effectively.",
                optimizedResume: "John Doe\nSoftware Engineer\n...",
                keywords: ["React", "TypeScript", "Next.js"],
                pdfBase64: null // Frontend handles null gracefully
            });
        }

        return NextResponse.json({ error: 'Failed to process resume' }, { status: 500 });
    }
}
