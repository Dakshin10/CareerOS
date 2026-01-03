import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

// Lazy init
const getModel = () => new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0.7, // Higher temp for creative job generation
});

export async function findOpportunities(profile: any, skills: string[]) {
    try {
        if (!process.env.OPENAI_API_KEY) throw new Error("Missing OpenAI Key");

        const targetRole = profile.targetRole || "Software Engineer";

        const response = await getModel().invoke([
            new SystemMessage(`You are an Opportunity Scout. Generate 5 realistic job postings for a candidate aiming for: ${targetRole}.
        The jobs should vary in company type (Startup, MNC, Remote).
        Output JSON: 
        [{
          "id": "1",
          "title": "...",
          "company": "...",
          "location": "...",
          "type": "Full-time" | "Internship" | "Contract",
          "match_score": 85-99,
          "source": "LinkedIn" | "Indeed" | "Company Site",
          "skills": ["Skill1", "Skill2"]
        }]`),
            new HumanMessage(`Candidate Skills: ${JSON.stringify(skills)}`)
        ]);

        return JSON.parse(response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (error) {
        console.warn("Opportunity Scout failed", error);
        // Fallback dynamic-ish data
        const role = profile.targetRole || "Developer";
        return [
            { id: 1, title: `Junior ${role}`, company: "TechCorp", location: "Remote", type: "Full-time", match_score: 92, source: "LinkedIn", skills: ["Basics"] },
            { id: 2, title: `${role} Intern`, company: "StartupX", location: "Bangalore", type: "Internship", match_score: 88, source: "Internshala", skills: ["Learning"] },
            { id: 3, title: `Associate ${role}`, company: "MNC Global", location: "Hyderabad", type: "Full-time", match_score: 85, source: "Naukri", skills: ["Communication"] },
        ];
    }
}
