import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";
import { JsonOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import { z } from "zod";

export const runtime = 'edge';

const pathwaySchema = z.object({
    targetRole: z.string(),
    totalDuration: z.string(),
    reasoning: z.string(),
    steps: z.array(z.object({
        id: z.string(),
        title: z.string(),
        nsqfLevel: z.number(),
        description: z.string(),
        skillsAcquired: z.array(z.string()),
        duration: z.string(),
        certification: z.string().optional(),
    })),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { educationLevel, sectorInterest, priorSkills, careerAspiration } = body;

        const model = new ChatOpenAI({
            modelName: "gpt-4o-mini",
            temperature: 0.7,
            apiKey: process.env.OPENAI_API_KEY,
        });

        const parser = new JsonOutputParser();

        const promptTemplate = PromptTemplate.fromTemplate(
            `You are an expert career counselor for the National Skills Qualification Framework (NSQF) in India.
      Create a detailed career pathway for a learner with the following profile:
      
      Education Level: {educationLevel}
      Sector Interest: {sectorInterest}
      Prior Skills: {priorSkills}
      Career Aspiration: {careerAspiration}
      
      Generate a step-by-step pathway from their current level to their aspiration (max NSQF Level 6 or 7).
      The pathway should include 3-5 distinct steps (roles/certifications).
      Each step must have an approximate NSQF level.
      
      Return the result as a valid JSON object matching this schema:
      {{
        "targetRole": "Final Job Role",
        "totalDuration": "Estimated time in months/years",
        "reasoning": "Why this path fits the learner",
        "steps": [
          {{
            "id": "step1",
            "title": "Role/Course Name",
            "nsqfLevel": 3,
            "description": "Brief description of the role",
            "skillsAcquired": ["Skill 1", "Skill 2"],
            "duration": "3 months",
            "certification": "Resulting Certification"
          }}
        ]
      }}
      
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
            format_instructions: parser.getFormatInstructions(),
        });

        return NextResponse.json(result);

    } catch (error: any) {
        console.error("AI Error:", error);
        // Return dummy data if API fails or key is missing
        return NextResponse.json({
            primary: {
                targetRole: "Full Stack Developer",
                totalDuration: "12 Months",
                reasoning: "Given your interest in Software Engineering, this path balances frontend aesthetics with backend logic.",
                steps: [
                    {
                        id: "step1",
                        title: "Junior Web Developer",
                        nsqfLevel: 4,
                        description: "Master HTML, CSS, JavaScript and React basics.",
                        skillsAcquired: ["HTML/CSS", "JavaScript", "React.js"],
                        duration: "3 months"
                    },
                    {
                        id: "step2",
                        title: "Frontend Engineer",
                        nsqfLevel: 5,
                        description: "Advanced state management, API integration, and performance.",
                        skillsAcquired: ["Redux/Zustand", "REST APIs", "Next.js"],
                        duration: "4 months"
                    },
                    {
                        id: "step3",
                        title: "Full Stack Developer",
                        nsqfLevel: 6,
                        description: "Backend development with Node.js and Database management.",
                        skillsAcquired: ["Node.js", "PostgreSQL", "System Design"],
                        duration: "5 months"
                    }
                ]
            },
            alternative: {
                targetRole: "DevOps Engineer",
                totalDuration: "14 Months",
                reasoning: "A strong alternative for high-demand infrastructure roles.",
                steps: [
                    {
                        id: "alt-step1",
                        title: "Linux Administrator",
                        nsqfLevel: 4,
                        description: "Base operating system management and scripting.",
                        skillsAcquired: ["Linux", "Bash", "Networking"],
                        duration: "3 months"
                    },
                    {
                        id: "alt-step2",
                        title: "Cloud Associate",
                        nsqfLevel: 5,
                        description: "Introduction to AWS/Azure and core cloud services.",
                        skillsAcquired: ["AWS", "Docker", "CI/CD"],
                        duration: "5 months"
                    },
                    {
                        id: "alt-step3",
                        title: "DevOps Engineer",
                        nsqfLevel: 6,
                        description: "Orchestration, automation, and reliability engineering.",
                        skillsAcquired: ["Kubernetes", "Terraform", "Monitoring"],
                        duration: "6 months"
                    }
                ]
            }
        });
    }
}
