"use client";

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import ReactFlow, {
    Node,
    Edge,
    Controls,
    Background,
    applyNodeChanges,
    applyEdgeChanges,
    NodeChange,
    EdgeChange,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import PathwayNode from '@/components/PathwayNode';
import { Activity } from 'lucide-react';

// Mock Data Generator (hoisted)
const getMockData = (role: string) => {
    const r = role.toLowerCase();
    const isData = r.includes('data') || r.includes('analy') || r.includes('science') || r.includes('ml') || r.includes('ai') || r.includes('machine');
    // Ensure ML roles don't accidentally trigger Dev if they contain "developer" (e.g. AI Developer)
    const isDev = (r.includes('dev') || r.includes('web') || r.includes('stack') || r.includes('software') || r.includes('engineer')) && !isData;
    const isDesign = r.includes('design') || r.includes('ui') || r.includes('ux') || r.includes('art');

    return [
        {
            id: '1',
            level: 'NSQF Level 2',
            title: `${role} Foundations`,
            status: 'completed',
            description: `Understand who is a ${role} and the core fundamentals of the industry.`,
            topics: isDev ? ["Internet Basics", "HTML5 Structure", "CSS Styling", "VS Code Setup"] :
                isData ? ["Data Literacy", "Excel Basics", "Logical Thinking", "Google Sheets"] :
                    isDesign ? ["Color Theory", "Typography", "Layout Basics", "Figma Intro"] :
                        [`Intro to ${role}`, "Core Concepts", "Tools Setup", "Safety Standards"]
        },
        {
            id: '2',
            level: 'NSQF Level 3',
            title: `Junior ${role} Skills`,
            status: 'in-progress',
            description: 'Gain hands-on proficiency with essential daily tools and basic workflows.',
            topics: isDev ? ["JavaScript Basics", "Git & GitHub", "Responsive Design", "DOM Manipulation"] :
                isData ? ["SQL Fundamentals", "Data Cleaning", "Python Basics", "Visualization"] :
                    isDesign ? ["Figma Mastery", "Wireframing", "Prototyping", "User Research"] :
                        [`Essential Tools for ${role}`, "Basic Workflows", "Standard Operating Procedures", "Beginner Projects"]
        },
        {
            id: '3',
            level: 'NSQF Level 4',
            title: `Associate ${role}`,
            status: 'locked',
            description: 'Execute real-world tasks independently and handle standard requirements.',
            topics: isDev ? ["React / Next.js", "API Integration", "Tailwind CSS", "State Management"] :
                isData ? ["Pandas & NumPy", "Tableau / PowerBI", "Statistical Analysis", "ETL Pipelines"] :
                    isDesign ? ["Design Systems", "Interactive Components", "Usability Testing", "Accessibility"] :
                        ["Project Management Basics", "Client Requirements", "Quality Assurance", "Intermediate Techniques"]
        },
        {
            id: '4',
            level: 'NSQF Level 5',
            title: `Senior ${role}`,
            status: 'locked',
            description: 'Master complex problem solving, architecture, and team leadership.',
            topics: isDev ? ["System Architecture", "Performance Optimization", "CI/CD Pipelines", "Team Leadership"] :
                isData ? ["Machine Learning", "Big Data Tech", "Advanced Modeling", "Data Strategy"] :
                    isDesign ? ["Design Strategy", "Brand Architecture", "Team Mentorship", "Complex Flows"] :
                        ["Advanced System Design", "Team Leadership", "Complex Problem Solving", "Strategic Planning"]
        },
    ];
};

export default function RoadmapPage() {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isGenerated, setIsGenerated] = useState(false);

    // User Input State
    const [showDialog, setShowDialog] = useState(false);
    const [targetRole, setTargetRole] = useState("");

    const nodeTypes = useMemo(() => ({
        'pathway-node': PathwayNode,
    }), []);

    // Layout helper (Horizontal)
    const getLayoutedElements = (items: any[]) => {
        const flowNodes: Node[] = [];
        const flowEdges: Edge[] = [];
        let xPos = 0;

        items.forEach((item, index) => {
            // Create Node
            flowNodes.push({
                id: item.id,
                position: { x: xPos, y: 0 },
                data: {
                    level: item.level,
                    title: item.title,
                    status: item.status,
                    description: item.description,
                    duration: item.duration || "4-6 weeks",
                    topics: item.topics || []
                },
                type: 'pathway-node',
            });

            // Create Edge to previous
            if (index > 0) {
                flowEdges.push({
                    id: `e${items[index - 1].id}-${item.id}`,
                    source: items[index - 1].id,
                    target: item.id,
                    animated: items[index - 1].status === 'completed',
                    style: {
                        stroke: items[index - 1].status === 'completed' ? '#10b981' : '#64748b',
                        strokeWidth: 3,
                    }
                });
            }

            xPos += 450; // Horizontal spacing
        });

        return { nodes: flowNodes, edges: flowEdges };
    };

    // Load from cache or poll if generating
    useEffect(() => {
        const cachedRole = localStorage.getItem("careerTargetRole");
        if (cachedRole) setTargetRole(cachedRole);

        const checkData = () => {
            const cached = localStorage.getItem("careerRoadmap");
            const isGenerating = localStorage.getItem("roadmap_generating") === "true";

            if (cached && cached !== "[]") {
                try {
                    const data = JSON.parse(cached);
                    if (Array.isArray(data) && data.length > 0) {
                        const { nodes, edges } = getLayoutedElements(data);
                        setNodes(nodes);
                        setEdges(edges);
                        setIsGenerated(true);
                        setIsLoading(false);
                        return true; // Found data
                    }
                } catch (e) {
                    console.error("Failed to parse cached roadmap", e);
                }
            }

            // If still generating in background (from Dashboard), keep loading state
            if (isGenerating) {
                setIsLoading(true);
                return false; // Not found yet, but wait
            }

            return false;
        };

        // Initial check
        if (!checkData()) {
            // If not found immediately, but flag is set, poll for it
            if (localStorage.getItem("roadmap_generating") === "true") {
                const interval = setInterval(() => {
                    const found = checkData();
                    const stillGenerating = localStorage.getItem("roadmap_generating") === "true";

                    // Stop if found OR if generation stopped (failed/finished)
                    if (found || !stillGenerating) {
                        clearInterval(interval);
                        if (!found) setIsLoading(false); // Stopped generating but no data
                    }
                }, 1000);

                // Safety timeout (60s)
                setTimeout(() => {
                    clearInterval(interval);
                    setIsLoading(false);
                }, 60000);

                return () => clearInterval(interval);
            }
        }
    }, []);

    const startGeneration = () => {
        // Always ask for role confirmation to ensure user intent
        setShowDialog(true);
    };

    const handleRecalibrate = async () => {
        setShowDialog(false);
        setIsLoading(true);
        try {
            // Save preference
            localStorage.setItem("careerTargetRole", targetRole);

            const profile = {
                githubParams: { language: "TypeScript" }, // In real app, fetch from auth/profile
                quizParams: { interest: targetRole }
            };

            const response = await fetch('/api/agents/path-builder', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    profile,
                    targetRole: targetRole
                })
            });

            if (!response.ok) throw new Error("Agent failed");

            // Agent returns Array of nodes
            const pathData = await response.json();

            // Fallback if Agent returns error/mock due to missing key (prototype safety)
            const safeData = Array.isArray(pathData) ? pathData : getMockData(targetRole);

            const { nodes: layoutNodes, edges: layoutEdges } = getLayoutedElements(safeData);

            setNodes(layoutNodes);
            setEdges(layoutEdges);
            setIsGenerated(true);

            // Cache it
            localStorage.setItem("careerRoadmap", JSON.stringify(safeData));

        } catch (error) {
            console.error("Recalibration failed", error);
            // Fallback only if totally failed
            const fallbackData = getMockData(targetRole);
            const { nodes, edges } = getLayoutedElements(fallbackData);
            setNodes(nodes);
            setEdges(edges);
            setIsGenerated(true);
            // Cache fallback too so other pages work
            localStorage.setItem("careerRoadmap", JSON.stringify(fallbackData));
        } finally {
            setIsLoading(false);
        }
    };

    const router = useRouter();

    const onNodesChange = useCallback(
        (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
        []
    );
    const onEdgesChange = useCallback(
        (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
        []
    );

    const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
        if (node.data.status === 'locked') {
            alert("This level is locked. Complete the previous level to unlock it.");
            return;
        }
        // Navigate to learning page with specific module
        router.push(`/learning?moduleId=${node.id}`);
    }, [router]);

    return (
        <div className="h-full flex flex-col p-6 space-y-4">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Your Career Roadmap</h1>
                    <p className="text-muted-foreground">Follow the NSQF pathway to achieve your goals.</p>
                </div>
                <Button onClick={startGeneration} disabled={isLoading}>
                    {isLoading ? "Analyzing..." : isGenerated ? "Recalibrate Path (AI)" : "Generate Roadmap"}
                </Button>
            </div>

            <div className='flex-1 h-[600px] border rounded-lg overflow-hidden bg-slate-950 relative'>
                {!isGenerated && !isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-950/80 backdrop-blur-sm">
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto text-indigo-400">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11a3 3 0 1 0 6 0 3 3 0 0 0-6 0" /><path d="M12 2a8 8 0 0 0-8 8.86l1 10.58a3 3 0 0 0 2.89 2.56h8.22a3 3 0 0 0 2.89-2.56l1-10.58A8 8 0 0 0 12 2Z" /><path d="M12 2v2" /><path d="M12 22v-2" /></svg>
                            </div>
                            <h3 className="text-xl font-semibold text-white">No Roadmap Found</h3>
                            <p className="text-slate-400 max-w-sm">Click "Generate Roadmap" to let our AI analyze your profile and build a custom NSQF path.</p>
                            <Button onClick={() => setShowDialog(true)} variant="default" className="bg-indigo-600 hover:bg-indigo-700 text-white">Generate Now</Button>
                        </div>
                    </div>
                )}

                {isLoading && !isGenerated && (
                    <div className="absolute inset-0 flex items-center justify-center z-20 bg-slate-950/90 backdrop-blur-sm">
                        <div className="text-center space-y-4 animate-pulse">
                            <Activity className="h-12 w-12 text-primary mx-auto animate-spin" />
                            <h3 className="text-xl font-semibold text-white">Designing your Career Path...</h3>
                            <p className="text-slate-400">AI is analyzing NSQF standards for {targetRole || "your role"}...</p>
                        </div>
                    </div>
                )}

                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onNodeClick={onNodeClick}
                    nodeTypes={nodeTypes}
                    fitView
                    attributionPosition="bottom-right"
                >
                    <Background />
                    <Controls />
                </ReactFlow>
            </div>

            <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Career Goals</DialogTitle>
                        <DialogDescription>
                            Where do you want to see yourself in 6 months?
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="role">Target Role</Label>
                            <Input
                                id="role"
                                placeholder="e.g. Full Stack Developer, Data Scientist..."
                                value={targetRole}
                                onChange={(e) => setTargetRole(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
                        <Button onClick={handleRecalibrate} disabled={!targetRole}>Generate Path</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
