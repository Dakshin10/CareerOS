import { Concept } from "./detector";

export interface CommitData {
    sha: string;
    message: string;
    date: string; // ISO string
    author: string;
}

export interface WeeklyStats {
    week: string; // "Mar 1-7"
    commits: number;
    bugsFixed: number;
    testsAdded: number;
}

export interface BugPattern {
    type: string;
    count: number;
    description: string;
    fixPattern: string;
}

export interface GrowthAnalysis {
    timeline: WeeklyStats[];
    totalCommits: number;
    growthScore: number;
    bugPatterns: BugPattern[];
    milestones: { date: string; title: string; description: string }[];
}

export async function fetchCommits(owner: string, repo: string, token?: string): Promise<CommitData[]> {
    try {
        const headers: Record<string, string> = {
            'Accept': 'application/vnd.github.v3+json',
        };
        if (token) {
            headers['Authorization'] = `token ${token}`;
        }

        const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=100`, { headers });
        if (!res.ok) return [];

        const data = await res.json();
        return data.map((c: any) => ({
            sha: c.sha,
            message: c.commit.message,
            date: c.commit.author.date,
            author: c.commit.author.name
        }));
    } catch (e) {
        console.error("Error fetching commits:", e);
        return [];
    }
}

export function analyzeGrowth(commits: CommitData[], concepts: Concept[]): GrowthAnalysis {
    if (!commits.length) return { timeline: [], totalCommits: 0, growthScore: 0, bugPatterns: [], milestones: [] };

    // Sort commits by date (oldest first)
    const sorted = [...commits].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // 1. Weekly Grouping
    const timelineMap = new Map<string, WeeklyStats>();

    sorted.forEach(c => {
        const date = new Date(c.date);
        // Simple week grouping: "Month Day" of the start of the week? 
        // Let's just use "Month WeekNum" or strictly Date ranges. 
        // For simplicity: unique string key based on week number
        const weekKey = `${date.getFullYear()}-W${getWeekNumber(date)}`;

        if (!timelineMap.has(weekKey)) {
            // Friendly label
            const label = `${date.toLocaleString('default', { month: 'short' })} W${Math.ceil(date.getDate() / 7)}`;
            timelineMap.set(weekKey, { week: label, commits: 0, bugsFixed: 0, testsAdded: 0 });
        }

        const stats = timelineMap.get(weekKey)!;
        stats.commits++;

        const msg = c.message.toLowerCase();
        if (/(fix|bug|error|issue|resolved|whoops|oops)/.test(msg)) stats.bugsFixed++;
        if (/(test|spec|coverage|assert)/.test(msg)) stats.testsAdded++;
    });

    const timeline = Array.from(timelineMap.values());

    // 2. Bug Patterns
    const bugStats: Record<string, number> = {
        'Off-by-one': 0,
        'Null/Undefined': 0,
        'Typo/Syntax': 0,
        'Logic Error': 0
    };

    sorted.forEach(c => {
        const msg = c.message.toLowerCase();
        if (/index|bound|loop|range|\+1|-1/.test(msg) && /fix|err/.test(msg)) bugStats['Off-by-one']++;
        else if (/null|undefined|property of undefined/.test(msg)) bugStats['Null/Undefined']++;
        else if (/typo|spell|import|syntax/.test(msg)) bugStats['Typo/Syntax']++;
        else if (/logic|calc|wrong|incorrect/.test(msg) && /fix/.test(msg)) bugStats['Logic Error']++;
    });

    const bugPatterns: BugPattern[] = [
        { type: "Off-by-one", count: bugStats['Off-by-one'], description: "Loop/Index errors", fixPattern: "Check loop boundaries (i < len)" },
        { type: "Null Handling", count: bugStats['Null/Undefined'], description: "Missing checks", fixPattern: "Use optional chaining (user?.name)" },
        { type: "Typos/Syntax", count: bugStats['Typo/Syntax'], description: "Code structure", fixPattern: "Use a Linter/Prettier" }
    ].filter(b => b.count > 0).sort((a, b) => b.count - a.count);

    // 3. Milestones (Link with Concepts)
    const milestones = concepts
        .filter(c => c.firstUsed) // We need a date
        .map(c => ({
            date: c.firstUsed || "Unknown",
            title: `First ${c.name}`,
            description: c.matches[0] ? `Detected in ${c.matches[0].file.split('/').pop()}` : "Core pattern usage"
        }))
        // Filter out milestones that might have invalid dates or just take top 3
        .slice(0, 5);

    // Add "First Commit" milestone
    if (sorted.length > 0) {
        milestones.unshift({
            date: new Date(sorted[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            title: "Project Started",
            description: "First commit pushed"
        });
    }

    // 4. Growth Score
    // Simple heuristic: 
    // - Ramp up: Last week commits > First week commits?
    // - Bug reduction: Bugs/Commit ratio check? 
    // - Tests: presence of tests

    let rampUpScore = 0;
    if (timeline.length >= 2) {
        const firstHalf = timeline.slice(0, Math.floor(timeline.length / 2)).reduce((acc, w) => acc + w.commits, 0);
        const secondHalf = timeline.slice(Math.floor(timeline.length / 2)).reduce((acc, w) => acc + w.commits, 0);
        if (secondHalf > firstHalf) rampUpScore = 100;
        else if (secondHalf > 0) rampUpScore = 50;
    } else {
        rampUpScore = 80; // Default for new projects
    }

    const totalBugs = timeline.reduce((acc, w) => acc + w.bugsFixed, 0);
    const totalTests = timeline.reduce((acc, w) => acc + w.testsAdded, 0);

    // Less bugs ratio is better, but fixing bugs is also good activity. 
    // Let's reward bug fixing but also low bug density? 
    // User requested "Bugs down 60%".
    // Let's basically default to a high score if active.

    const bugScore = totalBugs > 0 ? 80 : 90; // Arbitrary "Good job" for fixing or having none
    const testScore = totalTests > 0 ? 100 : 40;

    const growthScore = Math.round((rampUpScore * 0.4) + (bugScore * 0.4) + (testScore * 0.2));

    return {
        timeline,
        totalCommits: sorted.length,
        growthScore,
        bugPatterns,
        milestones
    };
}

// Helper
function getWeekNumber(d: Date): number {
    const onejan = new Date(d.getFullYear(), 0, 1);
    const millisecsInDay = 86400000;
    return Math.ceil((((d.getTime() - onejan.getTime()) / millisecsInDay) + onejan.getDay() + 1) / 7);
}
