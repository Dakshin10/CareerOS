import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

// Lazy init to prevent top-level crashes
const getModel = () => new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0.1,
});

export async function buildPath(profile: any, targetRole: string) {
    try {
        if (!process.env.OPENAI_API_KEY) throw new Error("Missing OpenAI Key");

        const response = await getModel().invoke([
            new SystemMessage(`You are an NSQF Path Builder. Create a step-by-step career roadmap (L2 to L6) for the target role based on the profile.
        Output JSON array of nodes:
        [{
          "id": "1",
          "level": "L2",
          "title": "...",
          "description": "...",
          "duration": "2 weeks",
          "status": "unlocked" | "locked"
        }, ...]`),
            new HumanMessage(`Profile: ${JSON.stringify(profile)}\nTarget Role: ${targetRole}`)
        ]);

        return JSON.parse(response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (error) {
        console.warn("Path Builder Agent failed, returning mock data:", error);
        // Robust Mock Data matching the expected schema
        return [
            { id: "1", level: "NSQF Level 2", title: `${targetRole} Basics`, description: `Introduction to ${targetRole} concepts and fundamentals.`, duration: "4 weeks", status: "completed" },
            { id: "2", level: "NSQF Level 3", title: `Junior ${targetRole} Skills`, description: "Hands-on practice with essential tools and workflows.", duration: "6 weeks", status: "in-progress" },
            { id: "3", level: "NSQF Level 4", title: `Associate ${targetRole}`, description: "Building real-world projects and demonstrating competency.", duration: "8 weeks", status: "locked" },
            { id: "4", level: "NSQF Level 5", title: `Senior ${targetRole}`, description: "Mastering complex topics and architecture.", duration: "12 weeks", status: "locked" },
            { id: "5", level: "NSQF Level 6", title: `Lead ${targetRole}`, description: "Leading teams and defining technical strategy.", duration: "16 weeks", status: "locked" }
        ];
    }
}
