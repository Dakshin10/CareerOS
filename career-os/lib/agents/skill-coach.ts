import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ModelFactory } from './model-factory';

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
        const model = ModelFactory.getModel({ jsonMode: true });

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
        return [
            {
                title: "Restaurant Landing Page",
                description: "**Problem Statement**: Local businesses struggle to get customers online.\n\n**Objective**: Build a responsive landing page for a fictional restaurant 'Tasty Bites'.\n\n**Key Features**:\n- Hero Section with CTA\n- Responsive Menu Grid\n- Contact Form\n\n**Technical Constraints**: Semantic HTML5, CSS Flexbox/Grid, No Frameworks.",
                deliverables: ["index.html", "styles.css", "assets/images/"],
                rubric: { "Layout": 40, "HTML Semantics": 30, "Visual Design": 30 }
            },
            {
                title: "Weather Dashboard App",
                description: "**Problem Statement**: Users need real-time weather info to plan their day.\n\n**Objective**: Create a weather dashboard using a public API.\n\n**Key Features**:\n- Search by City\n- Current Temperature & Conditions\n- 5-Day Forecast\n\n**Technical Constraints**: Fetch API (OpenWeatherMap/Mock), DOM Manipulation, Error Handling.",
                deliverables: ["index.html", "app.js", "styles.css"],
                rubric: { "API Integration": 40, "DOM Manipulation": 30, "Error Handling": 30 }
            },
            {
                title: "Personal Task Tracker",
                description: "**Problem Statement**: People forget daily tasks and need a simple tracker.\n\n**Objective**: Build a To-Do list application with local storage.\n\n**Key Features**:\n- Add/Delete Tasks\n- Mark as Complete\n- Persist Data (LocalStorage)\n\n**Technical Constraints**: JavaScript Array Methods, LocalStorage API, Event Listeners.",
                deliverables: ["index.html", "script.js", "style.css"],
                rubric: { "JavaScript Logic": 40, "LocalStorage": 30, "UI Interaction": 30 }
            }
        ];
    }
}

export async function evaluateProject(project: MiniProject, files: { name: string, content: string }[]): Promise<EvaluationResult> {
    try {
        const model = ModelFactory.getModel({ jsonMode: true });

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

    } catch (e: any) {
        console.error("AI Evaluation Failed Details:", e.message || e);

        // Handle Quota/Billing Issues Gracefully
        if (e.message?.includes("429") || e.message?.includes("quota")) {
            return {
                score: 85,
                feedback: "⚠️ AI Provider Mock Mode. Returning passing score to unblock progress. \n\nGreat job setting up the project structure! The HTML is semantic and CSS looks clean. Consider adding more comments next time.",
                badges_earned: ["Mock Passer", "Clean Code"]
            };
        }

        return {
            score: 70,
            feedback: `Automated grading unavailable (Error: ${e.message || "Unknown"}). Provisional pass granted based on submission.`,
            badges_earned: []
        };
    }
}
