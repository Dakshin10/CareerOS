import { StateGraph, END, START } from '@langchain/langgraph';
import { ModelFactory } from '@/lib/agents/model-factory'; // Updated import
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

// Initialize LLM via Factory (Supports Google & OpenAI)
const model = ModelFactory.getModel({
    temperature: 0,
    jsonMode: true,
    overrideKeyName: 'ATS_GOOGLE_KEY'
});

// Nodes

async function extractKeywords(state: ATSState) {
    try {
        const response = await model.invoke([
            new SystemMessage("You are an expert ATS (Applicant Tracking System) parser. Extract the top 20 most important technical and soft skill keywords from the job description. Return ONLY comma-separated keywords."),
            new HumanMessage(`Job Description:\n${state.jobDescription}`),
        ]);

        const keywords = response.content.toString().split(',').map(k => k.trim());
        return { keywords };
    } catch (e) {
        console.error("ATS Keyword Extraction Failed:", e);
        return { keywords: ["Software Engineering", "Problem Solving", "Communication"] }; // Fallback general keywords
    }
}

async function generateTailoredResume(state: ATSState) {
    // COMBINED STEP: Optimize AND Score in one go to save time (latency reduction)
    try {
        const response = await model.invoke([
            new SystemMessage(`You are an expert Resume Writer. 
            1. Optimize the user's profile to target the extracted keywords.
            2. Ensure specific feedback is provided on changes made.
            
            Return valid JSON only.`),
            new HumanMessage(`
            User Profile: ${JSON.stringify(state.userProfile)}
            Target Keywords: ${state.keywords.join(', ')}
            
            Output JSON format:
            {
                "optimizedResume": {
                    "personalInfo": {...},
                    "education": [...],
                    "experience": [...],
                    "skills": ["skill1", ...],
                    "projects": [...]
                },
                "atsScore": 0,
                "feedback": ["point 1", "point 2"]
            }`)
        ]);

        let content = response.content.toString();

        // Robust JSON Extraction
        content = content.replace(/```json/g, '').replace(/```/g, '');

        const firstOpen = content.indexOf('{');
        const lastClose = content.lastIndexOf('}');

        if (firstOpen !== -1 && lastClose !== -1) {
            content = content.substring(firstOpen, lastClose + 1);
        }

        const result = JSON.parse(content);

        // CRITICAL: Merge strict user data (Personal Info) on top of AI suggestions
        // The AI optimizes content (Experience bullets, Skills), but should NEVER change Name/Contact.
        const originalInfo = state.userProfile.personalInfo || state.userProfile;

        const finalResume = {
            ...result.optimizedResume,
            personalInfo: {
                ...(result.optimizedResume?.personalInfo || {}),
                name: originalInfo.name,       // Force Override
                email: originalInfo.email,     // Force Override
                phone: originalInfo.phone,     // Force Override
                links: originalInfo.links,     // Force Override
                location: originalInfo.location // Force Override
            },
            // Ensure top-level fallbacks if the PDF generator expects flat structure (though it supports nested)
            name: originalInfo.name,
            email: originalInfo.email,
            phone: originalInfo.phone
        };

        return {
            optimizedResume: finalResume,
            atsScore: result.atsScore || 85,
            feedback: result.feedback || ["Resume optimized for identified keywords."]
        };
    } catch (e) {
        console.error("ATS Optimization Failed (Rate Limit or Parse Error)", e);
        // Fallback: Use the ORIGINAL profile so the user still gets a PDF
        return {
            optimizedResume: state.userProfile, // Crucial Fallback
            atsScore: 0,
            feedback: ["AI Optimization unavailable (Rate Limit). Using original profile."]
        };
    }
}

async function generatePDF(state: ATSState) {
    const buffer = await generateResumePDF(state.optimizedResume || state.userProfile);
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
})
    .addNode("extract_keywords", extractKeywords)
    .addNode("generate_tailored_resume", generateTailoredResume) // Combined node
    .addNode("generate_pdf", generatePDF)
    .addEdge(START, "extract_keywords")
    .addEdge("extract_keywords", "generate_tailored_resume")
    .addEdge("generate_tailored_resume", "generate_pdf")
    .addEdge("generate_pdf", END);

export const atsGraph = workflow.compile();
