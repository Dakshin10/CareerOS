import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "dummy-key-for-build",
});

export async function POST(req: NextRequest) {
    try {
        const { messages, repoContext } = await req.json();

        const systemPrompt = `You are an AI assistant that is an expert at analyzing GitHub repositories.
You are currently helping the user understand the repository: "${repoContext.repoName}".

Repository Context:
- Name: ${repoContext.repoName}
- Description: ${repoContext.description || "No description"}
- Primary Language: ${repoContext.languages || "Unknown"}
- Stars: ${repoContext.stars || 0}

Answer questions about this repository based on the context provided. Be helpful, concise, and informative.
If you don't have specific information, provide general guidance based on the repo name and description.`;

        const formattedMessages = [
            { role: "system" as const, content: systemPrompt },
            ...messages.map((m: any) => ({
                role: m.role as "user" | "assistant",
                content: m.content
            }))
        ];

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: formattedMessages,
            temperature: 0.7,
            max_tokens: 500,
        });

        const content = completion.choices[0].message.content;

        return NextResponse.json({ content });
    } catch (error: any) {
        console.error("Repo chat error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to get response" },
            { status: 500 }
        );
    }
}
