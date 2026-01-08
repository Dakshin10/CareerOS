import { NextRequest, NextResponse } from 'next/server';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

// Lazy init
const getModel = () => new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0.2, // Low temp for factual video IDs
});

import puppeteer from 'puppeteer';

// Helper for offline/fallback mode (Safety Net)
const getFallbackVideo = (topic: string) => {
    const t = (topic || "").toLowerCase();

    // Specific User Overrides
    if (t.includes('internet') && t.includes('basics')) return { videoId: "zN8YNNHcaZc", title: "How the Internet Works", channel: "Simplilearn", duration: "10:00" };
    if (t.includes('vs code') || (t.includes('setup') && t.includes('code'))) return { videoId: "mL1IcxIUd5Y", title: "VS Code Setup Guide", channel: "FreeCodeCamp", duration: "10:00" };
    if (t.includes('git') && t.includes('github')) return { videoId: "mAFoROnOfHs", title: "Git & GitHub Crash Course", channel: "FreeCodeCamp", duration: "2:00:00" };
    if (t.includes('responsive')) return { videoId: "srvUrASNj0s", title: "Responsive Web Design", channel: "FreeCodeCamp", duration: "4:00:00" };
    if (t.includes('dom') && t.includes('manipulation')) return { videoId: "5fb2aPlgoys", title: "DOM Manipulation - Full Course", channel: "FreeCodeCamp", duration: "1:30:00" };

    // Cloud / DevOps
    if (t.includes('cloud') || t.includes('aws')) return { videoId: "SOTamWNgDKc", title: "AWS For Beginners", channel: "Simplilearn", duration: "10:00:00" };
    if (t.includes('docker') || t.includes('kubernetes') || t.includes('container')) return { videoId: "fqMOX6JJhGo", title: "Docker & Kubernetes Tutorial", channel: "FreeCodeCamp", duration: "4:00:00" };
    if (t.includes('linux') || t.includes('bash')) return { videoId: "wBp0Rb-ZJak", title: "Linux for Beginners", channel: "FreeCodeCamp", duration: "6:00:00" };

    // Web Dev - General
    if (t.includes('html')) return { videoId: "qz0aGYrrlhU", title: "HTML Full Course", channel: "FreeCodeCamp", duration: "4:00:00" };
    if (t.includes('css')) return { videoId: "1Rs2ND1ryYc", title: "CSS Full Course", channel: "FreeCodeCamp", duration: "6:00:00" };
    if (t.includes('react') || t.includes('next')) return { videoId: "bMknfKXIFA8", title: "React & Next.js Course", channel: "FreeCodeCamp", duration: "12:00:00" };
    if (t.includes('javascript') || t.includes('js')) return { videoId: "jS4aFq5-91M", title: "JavaScript Programming", channel: "FreeCodeCamp", duration: "7:00:00" };

    // Data Science
    if (t.includes('sql') || t.includes('database')) return { videoId: "HXV3zeQKqGY", title: "SQL Tutorial - Full Database Course", channel: "FreeCodeCamp", duration: "4:20:00" };
    if (t.includes('python')) return { videoId: "rfscVS0vtbw", title: "Python for Beginners", channel: "FreeCodeCamp", duration: "4:00:00" };
    if (t.includes('excel') || t.includes('sheet')) return { videoId: "Vl0H-qTclOg", title: "Excel Tutorial for Beginners", channel: "FreeCodeCamp", duration: "1:00:00" };
    if (t.includes('cleaning')) return { videoId: "8RMkDSE7WJK", title: "Data Cleaning with Python", channel: "FreeCodeCamp", duration: "1:30:00" };
    if (t.includes('visualization') || t.includes('tableau') || t.includes('power bi')) return { videoId: "r-uOLxNrNk4", title: "Data Visualization Tutorial", channel: "Simplilearn", duration: "4:00:00" };

    // Design
    if (t.includes('figma')) return { videoId: "jwMqVE1M0Kw", title: "Figma UI Design Tutorial", channel: "FreeCodeCamp", duration: "10:00:00" };

    // Default Fallback
    return { videoId: "l1EssrLxt7E", title: "Git & GitHub Crash Course", channel: "FreeCodeCamp", duration: "1:00:00" };
};

// Scrape YouTube for dynamic content if LLM is unavailable
async function scrapeYouTube(topic: string, role: string) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: true, // "new" is default in recent versions, explicitly true is fine
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-features=site-per-process', '--disable-gpu']
        });
        const page = await browser.newPage();

        // 1. Optimize: Block Resources (Images, Fonts, CSS)
        await page.setRequestInterception(true);
        page.on('request', (req) => {
            if (['image', 'stylesheet', 'font', 'media'].includes(req.resourceType())) {
                req.abort();
            } else {
                req.continue();
            }
        });

        // Search query optimized for tutorials
        const query = encodeURIComponent(`${topic} tutorial ${role}`);
        await page.goto(`https://www.youtube.com/results?search_query=${query}`, { waitUntil: 'domcontentloaded' }); // Faster than networkidle2

        // Wait for results - Reduced timeout for Fail-Fast
        await page.waitForSelector('ytd-video-renderer', { timeout: 8000 });

        // Extract first video details
        const videoData = await page.evaluate(() => {
            const firstVideo = document.querySelector('ytd-video-renderer');
            if (!firstVideo) return null;

            const titleEl = firstVideo.querySelector('#video-title');
            const channelEl = firstVideo.querySelector('#channel-info #text');
            const thumbnailEl = firstVideo.querySelector('div#thumbnail a');
            const timeEl = firstVideo.querySelector('span.ytd-thumbnail-overlay-time-status-renderer');

            const href = thumbnailEl?.getAttribute('href');
            const videoId = href ? href.split('v=')[1]?.split('&')[0] : null;

            return videoId ? {
                videoId,
                title: titleEl?.textContent?.trim() || "Dynamic Tutorial",
                channel: channelEl?.textContent?.trim() || "YouTube Educator",
                duration: timeEl?.textContent?.trim() || "10:00"
            } : null;
        });

        if (videoData) return videoData;
        throw new Error("No video found");

    } catch (error) {
        console.warn("Scraping skipped/failed (using fallback):", error instanceof Error ? error.message : "Unknown error");
        return getFallbackVideo(topic);
    } finally {
        if (browser) await browser.close();
    }
}

export async function POST(req: NextRequest) {
    let currentTopic = "general";
    let currentRole = "general";

    try {
        const body = await req.json();
        currentTopic = body.topic || "general";
        currentRole = body.role || "general";

        // Try LLM first if Key exists
        if (process.env.OPENAI_API_KEY) {
            try {
                const response = await getModel().invoke([
                    new SystemMessage(`You are a Learning Curator.
                    Find the SINGLE best YouTube video tutorial for the given topic.
                    Return JSON: { "videoId": "...", "title": "...", "channel": "...", "duration": "..." }`),
                    new HumanMessage(`Topic: ${currentTopic} for ${currentRole}`)
                ]);
                const content = response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim();
                return NextResponse.json(JSON.parse(content));
            } catch (e) {
                console.warn("LLM failed, falling back to Scraper");
            }
        }

        // Use Puppeteer Scraper (Dynamic)
        const scrapedData = await scrapeYouTube(currentTopic, currentRole);
        return NextResponse.json(scrapedData);

    } catch (error) {
        console.error("Learning Curator Critical Failure", error);
        return NextResponse.json(getFallbackVideo(currentTopic), { status: 200 });
    }
}
