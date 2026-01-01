import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";
import { JsonOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import { z } from "zod";

export const runtime = 'edge';

// NEW: Richer Schema for Visual Roadmap
const visualPathwaySchema = z.object({
    career: z.string(),
    nodes: z.array(z.object({
        id: z.string(),
        type: z.enum(["level", "checkpoint"]),
        title: z.string(),
        nsqf: z.string().optional(),
        role: z.string().optional(),
        status: z.enum(["completed", "current", "locked", "alternative"]),
        skills: z.array(z.string()).optional(),
        duration: z.string().optional(),
        outcome: z.string().optional(),
    })),
    arrows: z.array(z.object({
        from: z.string(),
        to: z.string(),
        label: z.string().optional(),
        style: z.enum(["solid", "dashed"]).optional(),
    }))
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { educationLevel, sectorInterest, priorSkills, careerAspiration, mode, duration } = body;

        // Configuration based on UI toggles
        const isFastTrack = mode === "fast";
        const isDetailed = mode === "detailed";

        // Use Google Gemini (via OpenRouter/LangChain standard or direct)
        // Assuming OPENAI_API_KEY is actually a Gemini/OpenRouter key per previous context, 
        // OR using the requested setup. The user said "openai", but usually we use what's configured.
        // I will keep the existing ChatOpenAI adapter but ensure the prompt is robust.
        const model = new ChatOpenAI({
            modelName: "gpt-4o-mini", // Or "gemini-pro" if configured
            temperature: 0.7,
            apiKey: process.env.OPENAI_API_KEY,
        });

        const parser = new JsonOutputParser();

        const promptTemplate = PromptTemplate.fromTemplate(
            `You are an expert career architect for the National Skills Qualification Framework (NSQF).
            Design a detailed, visual career roadmap for a learner targeting: {careerAspiration}.

            **Learner Profile:**
            - Education: {educationLevel}
            - Interest: {sectorInterest}
            - Skills: {priorSkills}
            - Pace: {mode} (Detailed vs Fast)

            **Strict Generation Rules:**
            1. **Start at Level 0 (Foundation)**: Always include a "Foundation" node (L0) for basics.
            2. **Progression**: L0 -> Checker -> L4 (Junior) -> Checker -> L5 (Mid) -> Branching (L6).
            3. **Explicit Nodes**: Generate a mixed list of "level" nodes (roles) and "checkpoint" nodes (assessments).
            4. **Explicit Arrows**: Define every connection with a "label" explaining the transition (e.g., "Build Basics", "Unlock L5").
            5. **Branching**: At L5/L6, split into a Main Track and an Alternative/Specialist Track.

            **JSON Output Format (Strict):**
            {{
                "career": "Target Role Title",
                "nodes": [
                    {{ "id": "L0", "type": "level", "nsqf": "0", "title": "Foundation", "role": "Starter", "status": "completed", "skills": ["Logic"], "duration": "1 mo" }},
                    {{ "id": "cp1", "type": "checkpoint", "title": "Logic Quiz", "status": "completed" }},
                    ... (L4, L5, L6 nodes)
                ],
                "arrows": [
                    {{ "from": "L0", "to": "cp1", "label": "Start" }},
                    ...
                ]
            }}

            Ensure the JSON is valid and matches this structure exactly. 
            Do NOT support "comparison" or "alternative" separate objects. ONE single rich graph.
            
            {format_instructions}
            `
        );

        const chain = RunnableSequence.from([
            promptTemplate,
            model,
            parser,
        ]);

        const result = await chain.invoke({
            educationLevel,
            sectorInterest,
            priorSkills: priorSkills || "None",
            careerAspiration,
            mode: mode || "standard",
            focus: focus || "General Path", // NEW: Pass focus
            format_instructions: parser.getFormatInstructions(),
        });

        return NextResponse.json(result);

    } catch (error: any) {
        console.error("AI Error:", error);

        // Fallback Mock Data matching the NEW schema
        return NextResponse.json({
            career: "Full Stack Developer (Fallback)",
            nodes: [
                { id: "L0", type: "level", nsqf: "0", title: "Digital Foundation", role: "Starter", duration: "4 Weeks", status: "completed", skills: ["Logic", "Internet"], outcome: "Ready" },
                { id: "cp-0", type: "checkpoint", title: "Logic Check", status: "completed" },
                { id: "L4", type: "level", nsqf: "4", title: "Junior Web Dev", role: "Junior Dev", duration: "3 Months", status: "completed", skills: ["JS", "HTML", "Git"], outcome: "Junior Role" },
                { id: "cp-1", type: "checkpoint", title: "Project Demo", status: "current" },
                { id: "L5", type: "level", nsqf: "5", title: "Frontend Eng", role: "Frontend Dev", duration: "5 Months", status: "current", skills: ["React", "API", "State"], outcome: "Frontend Eng" },
                { id: "cp-2a", type: "checkpoint", title: "Backend Verify", status: "locked" },
                { id: "L6", type: "level", nsqf: "6", title: "Full Stack", role: "Sr Dev", duration: "6 Months", status: "locked", skills: ["Node", "DB"], outcome: "Senior" }
            ],
            arrows: [
                { from: "L0", to: "cp-0", label: "Basics" },
                { from: "cp-0", to: "L4", label: "Unlock L4" },
                { from: "L4", to: "cp-1", label: "Master JS" },
                { from: "cp-1", to: "L5", label: "Promote" },
                { from: "L5", to: "cp-2a", label: "Backend" },
                { from: "cp-2a", to: "L6", label: "Full Stack" }
            ]
        });
    }
}
