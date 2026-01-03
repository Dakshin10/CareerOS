import { StateGraph, END, START } from '@langchain/langgraph';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { z } from 'zod';
import { generateResumePDF } from '@/lib/pdf-generator';

// Define the State
interface ATSState {
    userProfile: any;
    jobDescription: string;
    keywords: string[];
    optimizedResume: any;
    atsScore: number;
    feedback: string[];
    pdfBuffer?: Buffer;
}

// Initialize LLM
const model = new ChatOpenAI({
    modelName: "gpt-4o-mini", // Using the one specified in prompt
    temperature: 0,
});

// Nodes

async function extractKeywords(state: ATSState) {
    const response = await model.invoke([
        new SystemMessage("You are an expert ATS (Applicant Tracking System) parser. Extract the top 20 most important technical and soft skill keywords from the job description."),
        new HumanMessage(`Job Description:\n${state.jobDescription}`),
    ]);

    // Simple parsing for demo (in production, use structured output)
    const keywords = response.content.toString().split(',').map(k => k.trim());
    return { keywords };
}

async function optimizeResume(state: ATSState) {
    const response = await model.invoke([
        new SystemMessage("You are an expert Resume Writer. Optimize the user's profile to target the extracted keywords. Do not fabricate experience, but highlight relevant projects and skills. Return the result as valid JSON matching the ResumeData structure."),
        new HumanMessage(`
      User Profile: ${JSON.stringify(state.userProfile)}
      Target Keywords: ${state.keywords.join(', ')}
      
      Output JSON format:
      {
        "personalInfo": {...},
        "education": [...],
        "experience": [...],
        "skills": ["skill1", ...],
        "projects": [...]
      }
    `),
    ]);

    // Clean and parse JSON
    let content = response.content.toString();
    content = content.replace(/```json/g, '').replace(/```/g, '').trim();
    const optimizedResume = JSON.parse(content);

    return { optimizedResume };
}

async function scoreResume(state: ATSState) {
    const response = await model.invoke([
        new SystemMessage("You are an ATS Scoring Engine. Compare the optimized resume against the keywords. Provide a score (0-100) and feedback improvements."),
        new HumanMessage(`
      Optimized Resume: ${JSON.stringify(state.optimizedResume)}
      Target Keywords: ${state.keywords.join(', ')}
      
      Output format:
      Score: <number>
      Feedback: <bullet point list>
    `),
    ]);

    const output = response.content.toString();
    const scoreMatch = output.match(/Score:\s*(\d+)/);
    const score = scoreMatch ? parseInt(scoreMatch[1]) : 75;
    const feedback = output.split('Feedback:')[1]?.trim().split('\n').filter(l => l.trim().length > 0) || ["Review formatting"];

    return { atsScore: score, feedback };
}

async function generatePDF(state: ATSState) {
    const buffer = await generateResumePDF(state.optimizedResume);
    return { pdfBuffer: buffer };
}

// Build Graph
const workflow = new StateGraph<ATSState>({
    channels: {
        userProfile: { value: (x, y) => y ?? x, default: () => ({}) },
        jobDescription: { value: (x, y) => y ?? x, default: () => "" },
        keywords: { value: (x, y) => y ?? x, default: () => [] },
        optimizedResume: { value: (x, y) => y ?? x, default: () => ({}) },
        atsScore: { value: (x, y) => y ?? x, default: () => 0 },
        feedback: { value: (x, y) => y ?? x, default: () => [] },
        pdfBuffer: { value: (x, y) => y ?? x, default: () => undefined },
    }
});

workflow.addNode("extract_keywords", extractKeywords);
workflow.addNode("optimize_resume", optimizeResume);
workflow.addNode("score_resume", scoreResume);
workflow.addNode("generate_pdf", generatePDF);

workflow.addEdge(START, "extract_keywords");
workflow.addEdge("extract_keywords", "optimize_resume");
workflow.addEdge("optimize_resume", "score_resume");
workflow.addEdge("score_resume", "generate_pdf");
workflow.addEdge("generate_pdf", END);

export const atsGraph = workflow.compile();
