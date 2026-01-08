
import Parser from 'rss-parser';

// Types matching our internal Opportunity schema
export interface Opportunity {
    id: string;
    category: "Job" | "Hackathon" | "Competition";
    title: string;
    company: string;
    location: string;
    type: string;
    match_score?: number;
    source: string;
    link: string;
    skills: string[];
}

const parser = new Parser({
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8'
    }
});

// Generic RSS Fetcher with robust error handling and Keyword Filtering
async function fetchFromRSS(url: string, source: string, category: "Job" | "Hackathon", defaults: any = {}, query?: string): Promise<Opportunity[]> {
    try {
        // Wrap parsing with a strict timeout (4 seconds)
        const timeout = new Promise<any>((_, reject) => setTimeout(() => reject(new Error("RSS Timeout")), 4000));
        const feed = await Promise.race([parser.parseURL(url), timeout]);

        let items = feed.items;

        // FILTER: If a query is provided, fuzzy match against title/snippet
        if (query) {
            const keywords = query.toLowerCase().split(' ').filter(k => k.length > 2); // logical keywords
            items = items.filter((item: any) => {
                const text = ((item.title || "") + " " + (item.contentSnippet || "")).toLowerCase();
                // Match ANY keyword (relaxed) for aggregation
                return keywords.some(k => text.includes(k));
            });
        }

        return items.slice(0, 4).map((item: any, idx: number) => ({
            id: `${source.toLowerCase().replace(/\s/g, '')}-${idx}`,
            category,
            title: item.title || `${source} Opportunity`,
            company: source,
            location: defaults.location || "Remote/India",
            type: defaults.type || "Event",
            source: source,
            link: item.link || url,
            skills: [],
            match_score: defaults.baseScore || 80
        }));
    } catch (e) {
        // console.warn(`Failed to fetch ${source} RSS:`, e); 
        return [];
    }
}

export async function fetchInternships(query: string = ""): Promise<Opportunity[]> {
    const results = await Promise.allSettled([
        fetchFromRSS('https://skillindiadigital.gov.in/internship/feed', 'Skill India', 'Job', { type: "Internship", location: "India", baseScore: 85 }, query),
        fetchFromRSS('https://internshala.com/internships/feed', 'Internshala', 'Job', { type: "Internship", location: "India", baseScore: 90 }, query),
        fetchFromRSS('https://ybifoundation.com/feed', 'YBI', 'Job', { type: "Internship", baseScore: 80 }, query)
    ]);

    return results
        .filter(r => r.status === 'fulfilled')
        .flatMap(r => (r as PromiseFulfilledResult<Opportunity[]>).value);
}

export async function fetchHackathons(query: string = ""): Promise<Opportunity[]> {
    const results = await Promise.allSettled([
        fetchFromRSS('https://unstop.com/api/hackathons/feed', 'Unstop', 'Hackathon', { baseScore: 95 }, query), // Hackathons can be broader, maybe lighter filtering?
        fetchFromRSS('https://devpost.com/hackathons/feed', 'Devpost', 'Hackathon', { baseScore: 92 }, query),
        fetchFromRSS('https://devfolio.co/hackathons/feed', 'Devfolio', 'Hackathon', { baseScore: 90 }, query),
        fetchFromRSS('https://mlh.io/feed', 'MLH', 'Hackathon', { baseScore: 88 }, query)
    ]);

    return results
        .filter(r => r.status === 'fulfilled')
        .flatMap(r => (r as PromiseFulfilledResult<Opportunity[]>).value);
}

export async function fetchRapidAPIJobs(query: string): Promise<Opportunity[]> {
    const apiKey = process.env.RAPID_API_KEY;
    if (!apiKey) return [];

    try {
        // Mapped to 'Internships API' by fantastic-jobs or similar on RapidAPI
        const res = await fetch(`https://internships-api.p.rapidapi.com/search?query=${encodeURIComponent(query)}`, {
            headers: {
                'X-RapidAPI-Key': apiKey,
                'X-RapidAPI-Host': 'internships-api.p.rapidapi.com'
            }
        });

        const data = await res.json();
        // Adjust logic based on real API response structure; safety check:
        const list = Array.isArray(data) ? data : (data.data || []);

        return list.slice(0, 5).map((job: any, idx: number) => ({
            id: `rapid-${job.job_id || idx}`,
            category: 'Job',
            title: job.job_title || job.title,
            company: job.employer_name || job.company_name || "Unknown",
            location: job.job_city || job.location || "Remote",
            type: "Internship",
            source: "RapidAPI",
            link: job.job_apply_link || job.url,
            skills: [],
            match_score: 88
        }));
    } catch (e) {
        console.error("RapidAPI Error:", e);
        return [];
    }
}
