import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

const getModel = () => new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0.3,
});

export interface MiniProject {
    title: string;
    description: string;
    deliverables: string[];
    rubric: Record<string, number>;
}

export interface EvaluationResult {
    score: number;
    feedback: string;
    badges_earned: string[];
}

export async function generateProjects(nsqfLevel: number, role: string, topics: string[] = []): Promise<MiniProject[]> {
    try {
        const model = getModel();

        const topicContext = topics.length > 0
            ? `Specific Topics to Cover: ${topics.join(', ')}. Ensure the projects are directly relevant to these topics.`
            : "Focus on core competencies for this level.";

        const systemPrompt = `You are an expert technical mentor. Generate 3 distinct, hands-on mini-projects for a learner targeting the role of "${role}" at NSQF Level ${nsqfLevel}.

        Level Context & Guidelines:
        - Level 3 (Junior): Focus on small apps, functions, and logic. (e.g. "Build a personal portfolio website with a contact form")
        - Level 4 (Associate): Focus on integration, APIs, and workflows. (e.g. "Create a React dashboard fetching data from a public API")
        - Level 5 (Senior): Focus on architecture, optimization, and complexity.

        ${topicContext}

        CRITICAL INSTRUCTION:
        - The "description" MUST be a detailed text block (approx 150 words) formatted with \\n for line breaks.
        - STRICTLY FOLLOW this structure within the description string:
          **Problem Statement**: [Real world context]\\n
          **Objective**: [What to build]\\n
          **Key Features**: [List features]\\n
          **Technical Constraints**: [Specific tech requirements]
        
        For each project provide:
        - title: A catchy, professional title.
        - description: The structured guide as requested above.
        - deliverables: List of 3 specific artifacts (e.g., "index.html", "styles.css", "script.js").
        - rubric: A simple JSON object with 3-4 criteria summing to 100.

        IMPORTANT: Output ONLY a valid JSON array of objects.
        `;

        const response = await model.invoke([
            new SystemMessage(systemPrompt),
            new HumanMessage(`Generate 3 projects for ${role} Level ${nsqfLevel}`)
        ]);

        const text = response.content as string;
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr);

    } catch (e) {
        console.error("AI Project Gen Failed", e);
        // Better Fallback
        return [
            {
                title: "Restaurant Landing Page",
                description: "**Problem Statement**: Local businesses struggle to get customers online.\n\n**Objective**: Build a responsive landing page for a fictional restaurant 'Tasty Bites'.\n\n**Key Features**:\n- Hero Section with CTA\n- Responsive Menu Grid\n- Contact Form\n\n**Technical Constraints**: Use Semantic HTML5, CSS Flexbox/Grid. No Bootstrap/Tailwind.",
                deliverables: ["index.html", "styles.css", "assets/images/"],
                rubric: { "Layout & Responsiveness": 40, "HTML Structure": 30, "Visual Design": 30 }
            }
        ];
    }
}

export async function evaluateProject(project: MiniProject, files: { name: string, content: string }[]): Promise<EvaluationResult> {
    try {
        const model = getModel();

        // Format files for context
        const fileContext = files.map(f => `--- FILE: ${f.name} ---\n${f.content}\n`).join("\n");

        const systemPrompt = `You are a Senior Staff Engineer reviewing a code submission.
        
        Project Title: ${project.title}
        Project Description/Requirements:
        ${project.description}

        Rubric: ${JSON.stringify(project.rubric)}

        Task: Evaluate the user's uploaded files based strictly on the requirements and rubric.
        If the user failed to meet a specific "Technical Constraint" (e.g. used a forbidden library), deduct points for Code Quality or relevant category.
        
        Submission Context:
        ${fileContext}
        
        Output JSON:
        {
            "score": number (0-100),
            "feedback": "Specific, constructive feedback (max 3 sentences).",
            "badges_earned": ["Clean Code", "Optimized", etc] (optional, empty if none)
        }
        `;

        const response = await model.invoke([
            new SystemMessage(systemPrompt),
            new HumanMessage(`Evaluate this submission against the rubric.`)
        ]);

        const text = response.content as string;
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr);

    } catch (e) {
        console.error("AI Evaluation Failed", e);
        return {
            score: 70,
            feedback: "Automated grading unavailable. Provisional pass granted based on submission.",
            badges_earned: []
        };
    }
}
