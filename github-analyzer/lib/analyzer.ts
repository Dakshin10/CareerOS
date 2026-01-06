
export interface AnalysisResult {
    fileCount: number;
    breakdown: { name: string; value: number }[];
    score: number;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    checks: {
        hasReadme: boolean;
        hasTests: boolean;
        hasGitignore: boolean;
        monoliths: string[];
        layering: boolean;
    };
    fixes: string[];
}

export function analyzeStructure(tree: any[], readmeContent: string | null): AnalysisResult {
    let fileCount = 0;
    const extensions: Record<string, number> = {};
    const monoliths: string[] = [];
    let hasTests = false;
    let hasGitignore = false;
    // Simple heuristic for layering
    const keyFolders = new Set(['components', 'pages', 'utils', 'lib', 'services', 'controllers', 'models', 'api', 'routes']);
    let detectedKeyFolders = 0;

    // Process Tree
    tree.forEach((node: any) => {
        if (node.type === 'blob') {
            fileCount++;
            // Extension
            const ext = node.path.split('.').pop();
            if (ext && ext !== node.path) {
                const key = ext.toUpperCase();
                extensions[key] = (extensions[key] || 0) + 1;
            }

            // Gitignore
            if (node.path.endsWith('.gitignore')) hasGitignore = true;

            // Monolith detection (size based heuristic if lines not avail, but we rely on size from tree API)
            // Tree API returns 'size' in bytes. 2000 lines approx 60KB-100KB depending on verbosity.
            // Let's go with 50KB as warning for text files.
            if (node.size && node.size > 50000 && (ext === 'js' || ext === 'ts' || ext === 'tsx')) {
                monoliths.push(node.path);
            }
        }

        if (node.type === 'tree') {
            // Folder checks
            const name = node.path.split('/').pop()?.toLowerCase();
            if (name === 'test' || name === 'tests' || name === '__tests__') hasTests = true;

            if (keyFolders.has(name || '')) detectedKeyFolders++;
        }
    });

    // Breakdown
    const breakdown = Object.entries(extensions)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);

    // Scoring
    let score = 0;
    const fixes: string[] = [];

    // 1. Documentation
    if (readmeContent && readmeContent.length > 500) {
        score += 20;
    } else if (readmeContent) {
        score += 10;
        fixes.push("Expand README with installation instructions and TOC.");
    } else {
        fixes.push("Create a README.md to document your project.");
    }

    // 2. Testing
    if (hasTests) {
        score += 20;
    } else {
        fixes.push("Add a 'tests' folder and implement basic unit tests.");
    }

    // 3. Configuration
    if (hasGitignore) {
        score += 20;
    } else {
        fixes.push("Add .gitignore to exclude node_modules and secrets.");
    }

    // 4. Structure (Layering)
    if (detectedKeyFolders >= 2) {
        score += 20;
    } else {
        // Maybe it's simple, but for complex apps suggest patterns
        if (fileCount > 10) {
            fixes.push("Consider organizing code into 'components', 'utils', or 'lib' folders.");
        } else {
            // Small project, give pass
            score += 20;
        }
    }

    // 5. Monoliths
    if (monoliths.length > 0) {
        score = Math.max(0, score - (monoliths.length * 5));
        fixes.push(`Refactor large files: ${monoliths.slice(0, 2).join(', ')}...`);
    } else {
        score += 20;
    }

    // Grade
    let grade: 'A' | 'B' | 'C' | 'D' | 'F' = 'F';
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';

    return {
        fileCount,
        breakdown,
        score,
        grade,
        checks: {
            hasReadme: !!readmeContent,
            hasTests,
            hasGitignore,
            monoliths,
            layering: detectedKeyFolders >= 2
        },
        fixes
    };
}
