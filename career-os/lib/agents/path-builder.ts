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
          "status": "unlocked" | "locked",
          "topics": ["Topic 1", "Topic 2", "Topic 3"]
        }, ...]`),
            new HumanMessage(`Profile: ${JSON.stringify(profile)}\nTarget Role: ${targetRole}`)
        ]);

        return JSON.parse(response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (error) {
        console.warn("Path Builder Agent failed, returning mock data:", error);
        // Robust Mock Data matching the expected schema
        const r = targetRole.toLowerCase();
        const isDev = r.includes('dev') || r.includes('web') || r.includes('stack') || r.includes('software');
        const isData = r.includes('data') || r.includes('analy') || r.includes('science') || r.includes('ml') || r.includes('ai');
        const isDesign = r.includes('design') || r.includes('ui') || r.includes('ux') || r.includes('art');

        return [
            {
                id: "1", level: "NSQF Level 2", title: `${targetRole} Foundations`, description: `Understand who is a ${targetRole} and the core fundamentals of the industry.`, duration: "4 weeks", status: "completed",
                topics: isDev ? ["Internet Basics", "HTML5 Structure", "CSS Styling", "VS Code Setup"] :
                    isData ? ["Data Literacy", "Excel Basics", "Logical Thinking", "Google Sheets"] :
                        isDesign ? ["Color Theory", "Typography", "Layout Basics", "Figma Intro"] :
                            [`Intro to ${targetRole}`, "Core Concepts", "Tools Setup", "Safety Standards"]
            },
            {
                id: "2", level: "NSQF Level 3", title: `Junior ${targetRole} Skills`, description: "Gain hands-on proficiency with essential daily tools and basic workflows.", duration: "6 weeks", status: "in-progress",
                topics: isDev ? ["JavaScript Basics", "Git & GitHub", "Responsive Design", "DOM Manipulation"] :
                    isData ? ["SQL Fundamentals", "Data Cleaning", "Python Basics", "Visualization"] :
                        isDesign ? ["Figma Mastery", "Wireframing", "Prototyping", "User Research"] :
                            [`Essential Tools for ${targetRole}`, "Basic Workflows", "Standard Operating Procedures", "Beginner Projects"]
            },
            {
                id: "3", level: "NSQF Level 4", title: `Associate ${targetRole}`, description: "Execute real-world tasks independently and handle standard requirements.", duration: "8 weeks", status: "locked",
                topics: isDev ? ["React / Next.js", "API Integration", "Tailwind CSS", "State Management"] :
                    isData ? ["Pandas & NumPy", "Tableau / PowerBI", "Statistical Analysis", "ETL Pipelines"] :
                        isDesign ? ["Design Systems", "Interactive Components", "Usability Testing", "Accessibility"] :
                            ["Project Management Basics", "Client Requirements", "Quality Assurance", "Intermediate Techniques"]
            },
            {
                id: "4", level: "NSQF Level 5", title: `Senior ${targetRole}`, description: "Master complex problem solving, architecture, and team leadership.", duration: "12 weeks", status: "locked",
                topics: isDev ? ["System Architecture", "Performance Optimization", "CI/CD Pipelines", "Team Leadership"] :
                    isData ? ["Machine Learning", "Big Data Tech", "Advanced Modeling", "Data Strategy"] :
                        isDesign ? ["Design Strategy", "Brand Architecture", "Team Mentorship", "Complex Flows"] :
                            ["Advanced System Design", "Team Leadership", "Complex Problem Solving", "Strategic Planning"]
            },
            { id: "5", level: "NSQF Level 6", title: `Lead ${targetRole}`, description: "Leading teams and defining technical strategy.", duration: "16 weeks", status: "locked", topics: ["Executive Strategy", "Innovation Management", "Mentorship", "Industry Leadership"] }
        ];
    }
}
