import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { fetchRepoTree, fetchFileContent, fetchBatchFileContents } from "@/lib/github"
import { analyzeStructure } from "@/lib/analyzer"
import { detectConcepts } from "@/lib/detector"
import { fetchCommits, analyzeGrowth } from "@/lib/timeline"
import { FileTree } from "@/components/FileTree"
import { FileBreakdown } from "@/components/FileBreakdown"
import { StructureGrade } from "@/components/StructureGrade"
import { ConceptTable } from "@/components/ConceptTable"
import { QuickFixes } from "@/components/QuickFixes"
import { GrowthTimeline } from "@/components/GrowthTimeline"
import { ChatBot } from "@/components/ChatBot"
import { Button } from "@/components/ui/button"
import { DashboardGrid, GridSection } from "@/components/DashboardGrid"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function RepoAnalysisPage({ params }: { params: Promise<{ repoName: string }> }) {
    const { repoName } = await params;
    const session = await auth();

    if (!session?.accessToken) {
        redirect("/login");
    }

    const decodedRepoName = decodeURIComponent(repoName);
    let owner = session.user?.username;

    // Fallback logic
    if (!owner) {
        try {
            const profileRes = await fetch("https://api.github.com/user", {
                headers: { Authorization: `Bearer ${session.accessToken}` }
            });
            if (profileRes.ok) {
                const profile = await profileRes.json();
                owner = profile.login;
            }
        } catch (e) {
            console.error("Failed to fetch user profile for owner fallback", e);
        }
    }

    if (!owner) {
        return <div className="p-8 text-white">Error: Could not determine repository owner. Please Sign Out and Sign In again.</div>
    }

    let tree: any[] = [];
    let readme: string | null = null;
    let error: string | null = null;

    try {
        const treeData = await fetchRepoTree(owner, decodedRepoName, session.accessToken as string);
        tree = treeData.tree;

        const readmeNode = tree.find((n: any) => n.path.toLowerCase() === 'readme.md');
        if (readmeNode) {
            readme = await fetchFileContent(owner, decodedRepoName, readmeNode.path, session.accessToken as string);
        }
    } catch (e) {
        console.error(e);
        error = "Failed to load repository. Ensure it exists and you have access.";
    }

    if (error) {
        return <div className="p-8 text-white">{error}</div>
    }

    // Run Analysis
    const analysis = analyzeStructure(tree, readme);

    // Feature 3: Concept Detection
    const codeFiles = tree.filter((f: any) =>
        f.type === 'blob' &&
        /\.(js|ts|tsx|jsx|py|go|java|rs|sql)$/i.test(f.path) &&
        !f.path.includes('node_modules') &&
        !f.path.includes('dist')
    ).slice(0, 15);

    const fileContents = await fetchBatchFileContents(owner, decodedRepoName, codeFiles.map((f: any) => f.path), session.accessToken as string);
    const conceptAnalysis = detectConcepts(fileContents);

    // Feature 4: Timeline
    const commits = await fetchCommits(owner, decodedRepoName, session.accessToken as string);
    const growthAnalysis = analyzeGrowth(commits, conceptAnalysis.concepts);

    return (
        <div className="min-h-screen bg-black text-white p-4 md:p-6 lg:p-8">
            {/* Header */}
            <div className="mb-8">
                <Link href="/githubprofile">
                    <Button variant="ghost" className="mb-4 pl-0 hover:bg-transparent hover:text-gray-300 text-gray-500">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                    </Button>
                </Link>
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <span className="text-purple-400">/</span> {decodedRepoName}
                </h1>
                <p className="text-gray-500 mt-2">Structure Analysis & Health Check</p>
            </div>

            <DashboardGrid>
                {/* LEFT SIDEBAR: Stats + File Explorer */}
                <div className="sidebar-section">
                    {/* Stats Cards Stacked */}
                    <StructureGrade
                        grade={analysis.grade}
                        score={analysis.score}
                        checks={analysis.checks}
                        fileCount={codeFiles.length}
                        folderCount={tree.filter(i => i.type === 'directory').length}
                        depth={3}
                    />

                    <FileBreakdown breakdown={analysis.breakdown} />

                    {/* File Explorer - Stretches to fill remaining sidebar height */}
                    <div className="glass-card rounded-xl overflow-hidden flex flex-col min-h-[800px] max-h-[1500px]">
                        <div className="px-4 py-3 border-b border-white/10 bg-gradient-to-r from-purple-500/10 to-blue-500/10 shrink-0">
                            <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                                📁 Repository Files
                            </h3>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                            <FileTree items={tree} />
                        </div>
                    </div>
                </div>

                {/* RIGHT CONTENT: Main Analysis */}
                <GridSection className="min-w-0">
                    {/* Row 1: Quick Fixes Only */}
                    <QuickFixes fixes={analysis.fixes} />

                    {/* Row 2: Concepts (Full Width) */}
                    <ConceptTable
                        concepts={conceptAnalysis.concepts.map(c => ({
                            ...c,
                            pattern: undefined as any
                        }))}
                        totalFiles={codeFiles.length}
                    />

                    {/* Row 3: Growth Timeline (Full Width) */}
                    <GrowthTimeline analysis={growthAnalysis} />
                </GridSection>
            </DashboardGrid>

            {/* ChatBot Integration */}
            <ChatBot
                repoContext={{
                    grade: analysis.grade,
                    score: analysis.score,
                    fileCount: codeFiles.length,
                    folderCount: tree.filter(i => i.type === 'directory').length,
                    // Remove RegExp pattern which is not serializable
                    concepts: conceptAnalysis.concepts.map(c => ({
                        name: c.name,
                        category: c.category,
                        count: c.count,
                        matches: c.matches
                    })),
                    milestones: growthAnalysis.milestones,
                    bugPatterns: growthAnalysis.bugPatterns,
                    growthScore: growthAnalysis.growthScore,
                    totalCommits: growthAnalysis.totalCommits
                }}
            />
        </div>
    )
}
