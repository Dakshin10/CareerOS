import { ModelFactory } from './model-factory';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { fetchInternships, fetchHackathons, fetchRapidAPIJobs } from '../services/job-sources';

// Lazy init
const getModel = () => ModelFactory.getModel({
    temperature: 0.7,
    overrideKeyName: 'SCOUT_GOOGLE_KEY'
});

export async function findOpportunities(profile: any, skills: string[]) {
    const targetRole = profile.targetRole || "Software Engineer";

    // 1. Fetch Real Data (Parallel) - Now using aggregated fetchers with ROLE FILTER
    const [internships, hackathons, rapidApiJobs] = await Promise.all([
        fetchInternships(targetRole), // Filter by role (e.g. "Data Analyst")
        fetchHackathons("technology"), // Hackathons are broader, keep "tech" or "software" to avoid completely empty results if role is specific
        fetchRapidAPIJobs(`${targetRole} Intern`)
    ]);

    const realOpportunities = [...internships, ...hackathons, ...rapidApiJobs];

    try {
        // Validation removed: ModelFactory handles key checks internally

        // 2. Fetch AI Data (Supplement)
        const countNeeded = Math.max(2, 6 - realOpportunities.length); // Get at least some, or fill gap

        const response = await getModel().invoke([
            new SystemMessage(`You are an Opportunity Scout. Generate ${countNeeded} realistic opportunities for: ${targetRole}.
        
        Mix: Jobs (Role Specific), Hackathons (General/Diverse), Competitions (General).
        
        CRITICAL: Hackathons and Competitions should NOT be limited to "${targetRole}". They should be open to all tech stacks (e.g. Open Innovation, AI, Web3).

        Output JSON: 
        [{
          "id": "ai-1",
          "category": "Job" | "Hackathon" | "Competition",
          "title": "...",
          "company": "...",
          "location": "...",
          "type": "Full-time" | "Internship" | "Event",
          "match_score": 85-99,
          "source": "AI Suggested",
          "link": "https://search-url...",
          "skills": ["Skill1", "Skill2"]
        }]
        
        Ensure "link" is a functional search URL.`),
            new HumanMessage(`Candidate Skills: ${JSON.stringify(skills)}`)
        ]);

        const aiOpportunities = JSON.parse(response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim());

        // 3. Merge: Prioritize Real, then AI
        return [...realOpportunities, ...aiOpportunities].slice(0, 10);

    } catch (error) {
        console.warn("AI Scout failed, using real data or fallback", error);

        if (realOpportunities.length > 0) return realOpportunities;

        // Ultimate Fallback
        const encodedRole = encodeURIComponent(targetRole);
        return [
            // Jobs/Internships
            { id: 1, category: "Job", title: `Junior ${targetRole}`, company: "TechCorp", location: "Remote", type: "Full-time", match_score: 92, source: "LinkedIn", link: `https://www.linkedin.com/jobs/search/?keywords=${encodedRole}`, skills: ["Basics"] },
            { id: 2, category: "Job", title: `${targetRole} Intern`, company: "StartupX", location: "Bangalore", type: "Internship", match_score: 88, source: "Internshala", link: `https://internshala.com/internships/keywords-${encodedRole}`, skills: ["Learning"] },
            { id: 4, category: "Job", title: "Frontend Developer (Fresher)", company: "InnovateLabs", location: "Pune", type: "Full-time", match_score: 85, source: "Naukri", link: `https://www.naukri.com/${encodedRole}-jobs`, skills: ["React", "CSS"] },
            { id: 5, category: "Job", title: "Open Source Contributor", company: "Global Foundation", location: "Remote", type: "Part-time", match_score: 82, source: "GitHub", link: "https://github.com/topics/good-first-issue", skills: ["Git", "Collaboration"] },

            // Hackathons
            { id: 3, category: "Hackathon", title: "Global AI Hackathon", company: "DevCommunity", location: "Online", type: "Event", match_score: 95, source: "Devpost", link: "https://devpost.com/hackathons", skills: ["Innovation", "AI"] },
            { id: 6, category: "Hackathon", title: "Web3 World Championship", company: "CryptoGuild", location: "Online", type: "Event", match_score: 90, source: "Devfolio", link: "https://devfolio.co/hackathons", skills: ["Blockchain", "Solidity"] },
            { id: 7, category: "Hackathon", title: "Smart India Hackathon 2026", company: "Govt of India", location: "New Delhi", type: "Event", match_score: 98, source: "SIH", link: "https://sih.gov.in/", skills: ["Problem Solving"] },
            { id: 8, category: "Competition", title: "CodeCheck Weekly Challenge", company: "CodeCheck", location: "Online", type: "Event", match_score: 85, source: "HackerRank", link: "https://www.hackerrank.com/contests", skills: ["DSA", "Algorithms"] }
        ];
    }
}
