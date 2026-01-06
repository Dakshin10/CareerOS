import { tool } from 'ai';
import { z } from 'zod';
import {
    getRepoContent,
    getRepoCommits,
    getRepoIssues,
    getRepoPRs
} from '@/lib/github';

// Helper to enforce repo restriction
function validateRepoAccess(restrictedRepo: string | undefined, owner: string, repo: string) {
    if (restrictedRepo) {
        const fullRepo = `${owner}/${repo}`;
        console.log(`[Tool Check] Restricted: '${restrictedRepo}' vs Requested: '${fullRepo}'`);
        // Case-insensitive check to be robust
        if (restrictedRepo.toLowerCase() !== fullRepo.toLowerCase()) {
            console.error(`[Tool Blocked] Access denied to '${fullRepo}'`);
            throw new Error(`ACCESS DENIED: You are restricted to the '${restrictedRepo}' repository. You cannot access '${fullRepo}'.`);
        }
    }
}

// Tool to list files in a repository
export const listFilesTool = (accessToken: string, restrictedRepo?: string) => tool({
    description: 'List files and directories in a GitHub repository folder',
    parameters: z.object({
        owner: z.string().describe('The username of the repository owner'),
        repo: z.string().describe('The name of the repository'),
        path: z.string().optional().describe('The path to list (leave empty for root)'),
    }),
    execute: async ({ owner, repo, path }: { owner: string, repo: string, path?: string }) => {
        try {
            validateRepoAccess(restrictedRepo, owner, repo);
            const data = await getRepoContent(accessToken, owner, repo, path || '');
            if (Array.isArray(data)) {
                return data.map((item: any) => ({
                    name: item.name,
                    type: item.type, // 'file' or 'dir'
                    path: item.path,
                }));
            }
            return { error: "Not a directory" };
        } catch (error) {
            return { error: String(error) };
        }
    },
});

// Tool to read a specific file
export const readFileTool = (accessToken: string, restrictedRepo?: string) => tool({
    description: 'Read the text content of a code file',
    parameters: z.object({
        owner: z.string().describe('The username of the repository owner'),
        repo: z.string().describe('The name of the repository'),
        path: z.string().describe('The full path to the file'),
    }),
    execute: async ({ owner, repo, path }: { owner: string, repo: string, path: string }) => {
        try {
            validateRepoAccess(restrictedRepo, owner, repo);
            const data = await getRepoContent(accessToken, owner, repo, path);
            if (!Array.isArray(data) && data.content) {
                // GitHub API returns base64
                const content = Buffer.from(data.content, 'base64').toString('utf-8');
                return { content };
            }
            return { error: "File not found or is a directory" };
        } catch (error) {
            return { error: String(error) };
        }
    },
});

// Tool to get recent commits
export const getCommitsTool = (accessToken: string, restrictedRepo?: string) => tool({
    description: 'Get recent commits for a repository to understand history and changes',
    parameters: z.object({
        owner: z.string().describe('The username of the repository owner'),
        repo: z.string().describe('The name of the repository'),
        limit: z.number().optional().describe('Number of commits to fetch (default 10)'),
    }),
    execute: async ({ owner, repo, limit }: { owner: string, repo: string, limit?: number }) => {
        try {
            validateRepoAccess(restrictedRepo, owner, repo);
            const data = await getRepoCommits(accessToken, owner, repo, limit || 10);
            if (Array.isArray(data)) {
                return data.map((commit: any) => ({
                    message: commit.commit.message,
                    author: commit.commit.author.name,
                    date: commit.commit.author.date,
                    sha: commit.sha.substring(0, 7),
                }));
            }
            return { error: "Failed to fetch commits" };
        } catch (error) {
            return { error: String(error) };
        }
    },
});

// Tool to get issues
export const getIssuesTool = (accessToken: string, restrictedRepo?: string) => tool({
    description: 'Get recent issues (open and closed) to understand project context',
    parameters: z.object({
        owner: z.string().describe('The username of the repository owner'),
        repo: z.string().describe('The name of the repository'),
    }),
    execute: async ({ owner, repo }: { owner: string, repo: string }) => {
        try {
            validateRepoAccess(restrictedRepo, owner, repo);
            const data = await getRepoIssues(accessToken, owner, repo);
            if (Array.isArray(data)) {
                return data.map((issue: any) => ({
                    number: issue.number,
                    title: issue.title,
                    state: issue.state,
                    body: issue.body ? issue.body.substring(0, 200) + '...' : 'No description',
                }));
            }
            return { error: "Failed to fetch issues" };
        } catch (error) {
            return { error: String(error) };
        }
    },
});

// Tool to get PRs
export const getPRsTool = (accessToken: string, restrictedRepo?: string) => tool({
    description: 'Get recent Pull Requests to understand ongoing work',
    parameters: z.object({
        owner: z.string().describe('The username of the repository owner'),
        repo: z.string().describe('The name of the repository'),
    }),
    execute: async ({ owner, repo }: { owner: string, repo: string }) => {
        try {
            validateRepoAccess(restrictedRepo, owner, repo);
            const data = await getRepoPRs(accessToken, owner, repo);
            if (Array.isArray(data)) {
                return data.map((pr: any) => ({
                    number: pr.number,
                    title: pr.title,
                    state: pr.state,
                    user: pr.user.login,
                }));
            }
            return { error: "Failed to fetch PRs" };
        } catch (error) {
            return { error: String(error) };
        }
    },
});
