"use client";

import { useState, useCallback, useEffect, useMemo } from 'react';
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

    // Layout helper
    const getLayoutedElements = (items: any[]) => {
        const flowNodes: Node[] = [];
        const flowEdges: Edge[] = [];
        let yPos = 0;

        items.forEach((item, index) => {
            // Create Node
            flowNodes.push({
                id: item.id,
                position: { x: 250 - (320 / 2) + 125, y: yPos }, // Center alignment adjustment (320px width node)
                data: {
                    level: item.level,
                    title: item.title,
                    status: item.status,
                    description: item.description,
                    duration: item.duration || "4-6 weeks"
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
                        stroke: items[index - 1].status === 'completed' ? '#22c55e' : '#94a3b8',
                        strokeWidth: 2,
                    }
                });
            }

            yPos += 250; // Increased spacing for cards
        });

        return { nodes: flowNodes, edges: flowEdges };
    };

    // Load from cache on mount
    useEffect(() => {
        const cached = localStorage.getItem("careerRoadmap");
        const cachedRole = localStorage.getItem("careerTargetRole");
        if (cachedRole) setTargetRole(cachedRole);

        if (cached) {
            try {
                const data = JSON.parse(cached);
                const { nodes, edges } = getLayoutedElements(data);
                setNodes(nodes);
                setEdges(edges);
                setIsGenerated(true);
            } catch (e) {
                console.error("Failed to parse cached roadmap", e);
            }
        }
    }, []);

    const startGeneration = () => {
        if (!targetRole.trim()) {
            setShowDialog(true);
            return;
        }
        handleRecalibrate();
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

    const onNodesChange = useCallback(
        (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
        []
    );
    const onEdgesChange = useCallback(
        (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
        []
    );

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

            <div className='flex-1 h-[600px] border rounded-lg overflow-hidden bg-white relative'>
                {!isGenerated && !isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-50/80 backdrop-blur-sm">
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto text-indigo-600">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11a3 3 0 1 0 6 0 3 3 0 0 0-6 0" /><path d="M12 2a8 8 0 0 0-8 8.86l1 10.58a3 3 0 0 0 2.89 2.56h8.22a3 3 0 0 0 2.89-2.56l1-10.58A8 8 0 0 0 12 2Z" /><path d="M12 2v2" /><path d="M12 22v-2" /></svg>
                            </div>
                            <h3 className="text-xl font-semibold">No Roadmap Found</h3>
                            <p className="text-muted-foreground max-w-sm">Click "Generate Roadmap" to let our AI analyze your profile and build a custom NSQF path.</p>
                            <Button onClick={() => setShowDialog(true)}>Generate Now</Button>
                        </div>
                    </div>
                )}

                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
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

const getMockData = (role: string) => [
    { id: '1', level: 'NSQF Level 2', title: `${role} Foundations`, status: 'completed', description: `Basics of ${role} and core concepts.` },
    { id: '2', level: 'NSQF Level 3', title: `Junior ${role} Skills`, status: 'in-progress', description: 'Hands-on practice with essential tools.' },
    { id: '3', level: 'NSQF Level 4', title: `Associate ${role}`, status: 'locked', description: 'Real-world projects and competency.' },
    { id: '4', level: 'NSQF Level 5', title: `Senior ${role}`, status: 'locked', description: 'Complex architecture and leadership.' },
];
