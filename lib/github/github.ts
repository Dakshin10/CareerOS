const GITHUB_API = "https://api.github.com";

async function fetchWithRetry(url: string, options: RequestInit, retries = 3, backoff = 1000): Promise<Response> {
    for (let i = 0; i < retries; i++) {
        const res = await fetch(url, options);
        if (res.status === 429 || res.status >= 500) {
            const waitTime = backoff * Math.pow(2, i);
            console.warn(`Rate limit/Server error ${res.status}. Retrying in ${waitTime}ms...`);
            await new Promise(r => setTimeout(r, waitTime));
            continue;
        }
        return res;
    }
    throw new Error(`Failed to fetch ${url} after ${retries} retries`);
}

export async function getGitHubProfile(accessToken: string) {
    const res = await fetchWithRetry(`${GITHUB_API}/user`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
        },
    });
    if (!res.ok) throw new Error("Failed to fetch profile");
    return res.json();
}

export async function getUserRepos(accessToken: string) {
    // Fetch 50 most recent repos, sorted by pushed_at
    const res = await fetchWithRetry(`${GITHUB_API}/user/repos?sort=pushed&per_page=50`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
        },
    });
    if (!res.ok) throw new Error("Failed to fetch repos");
    return res.json();
}

export async function getRepoReadme(accessToken: string, owner: string, repo: string) {
    try {
        const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/readme`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: "application/vnd.github.v3.raw", // Get raw content
            },
        });
        if (!res.ok) return null;
        return await res.text();
    } catch (e) {
        return null;
    }
}

export async function getCommitActivity(accessToken: string, owner: string, repo: string) {
    try {
        const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/stats/participation`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: "application/vnd.github.v3+json",
            },
        });
        if (!res.ok) return null;
        return await res.json();
    } catch (e) {
        return null;
    }
}

export async function getRepoContent(accessToken: string, owner: string, repo: string, path: string = "") {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
        },
    });
    if (!res.ok) throw new Error(`Failed to fetch content at ${path}`);
    return res.json();
}

export async function getRepoCommits(accessToken: string, owner: string, repo: string, limit: number = 10) {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/commits?per_page=${limit}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
        },
    });
    if (!res.ok) throw new Error("Failed to fetch commits");
    return res.json();
}

export async function getRepoIssues(accessToken: string, owner: string, repo: string, limit: number = 10) {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/issues?state=all&per_page=${limit}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
        },
    });
    if (!res.ok) throw new Error("Failed to fetch issues");
    return res.json();
}

export async function getRepoPRs(accessToken: string, owner: string, repo: string, limit: number = 10) {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/pulls?state=all&per_page=${limit}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
        },
    });
    if (!res.ok) throw new Error("Failed to fetch PRs");
    return res.json();
}

export async function fetchRepoTree(owner: string, repo: string, accessToken: string) {
    // Get default branch
    console.log(`[fetchRepoTree] Fetching info for: ${owner}/${repo}`);
    const repoRes = await fetchWithRetry(`${GITHUB_API}/repos/${owner}/${repo}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
        },
    });

    if (!repoRes.ok) {
        console.error(`[fetchRepoTree] Error ${repoRes.status} for ${owner}/${repo}: ${await repoRes.text()}`);
        throw new Error("Failed to fetch repo info");
    }
    const repoData = await repoRes.json();
    const branch = repoData.default_branch;

    const res = await fetchWithRetry(`${GITHUB_API}/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github.v3+json",
        },
    });
    if (!res.ok) throw new Error("Failed to fetch tree");
    return res.json();
}

export async function fetchFileContent(owner: string, repo: string, path: string, accessToken: string) {
    try {
        const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: "application/vnd.github.v3+json",
            },
        });

        if (!res.ok) return null;
        const data = await res.json();

        if ('content' in data) {
            return Buffer.from(data.content, 'base64').toString('utf-8');
        }
        return null;
    } catch (e) {
        return null;
    }
}

export async function fetchBatchFileContents(owner: string, repo: string, paths: string[], accessToken: string) {
    // Limit concurrency to 5 requests at a time to be nice to the API
    const results: { path: string, content: string }[] = [];
    const batchSize = 5;

    for (let i = 0; i < paths.length; i += batchSize) {
        const batch = paths.slice(i, i + batchSize);
        const promises = batch.map(async (path) => {
            const content = await fetchFileContent(owner, repo, path, accessToken);
            if (content) {
                return { path, content };
            }
            return null;
        });

        const batchResults = await Promise.all(promises);
        batchResults.forEach(res => {
            if (res) results.push(res);
        });
    }

    return results;
}
