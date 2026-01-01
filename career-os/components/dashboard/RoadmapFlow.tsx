"use client";

import { useMemo, useState, useEffect } from "react";
import ReactFlow, {
    Background,
    Edge,
    Node,
    useEdgesState,
    useNodesState,
    MarkerType,
    Controls,
} from "reactflow";
import "reactflow/dist/style.css";
import RoadmapNodeCard from "./RoadmapNodeCard";
import CheckpointNode from "./CheckpointNode";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, RefreshCw, Layers, Clock } from "lucide-react";

// --- TYPES ---
interface CareerLevel {
    id: string;
    type: "level";
    title: string;
    role: string;
    nsqf: string;
    duration: string;
    status: "completed" | "current" | "locked" | "alternative";
    skills: string[];
    outcome: string;
}

interface SkillCheckpoint {
    id: string;
    type: "checkpoint";
    title: string;
    status: "completed" | "current" | "locked";
}

interface ProgressionArrow {
    from: string;
    to: string;
    label?: string;
    style?: "solid" | "dashed";
}

interface CareerRoadmapData {
    career: string;
    nodes: (CareerLevel | SkillCheckpoint)[];
    arrows: ProgressionArrow[];
}

const nodeTypes = {
    roadmapNode: RoadmapNodeCard,
    checkpointNode: CheckpointNode,
};

// Fallback Data if API hasn't loaded (Initial)
const INITIAL_DEMO_DATA: CareerRoadmapData = {
    career: "Full Stack Developer",
    nodes: [
        { id: "L0", type: "level", nsqf: "0", title: "Digital Foundation", role: "Starter", duration: "6 Weeks", status: "completed", skills: ["Logic", "Internet"], outcome: "Ready" },
        { id: "cp-0", type: "checkpoint", title: "Logic Pass", status: "completed" },
        { id: "L4", type: "level", nsqf: "4", title: "Junior Dev", role: "Junior", duration: "3 Mo", status: "current", skills: ["JS", "HTML"], outcome: "Junior Role" }
    ],
    arrows: [
        { from: "L0", to: "cp-0", label: "Basics" },
        { from: "cp-0", to: "L4", label: "Unlock L4" }
    ]
};

export default function RoadmapFlow() {
    const [roadmapData, setRoadmapData] = useState<CareerRoadmapData | null>(null);
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState("standard");
    const [duration, setDuration] = useState("standard");

    // Fetch Pathway on Mount (or Regenerate)
    const fetchPathway = async () => {
        setLoading(true);
        try {
            // Retrieve profile from local storage (mocking real user data source)
            const storedProfile = localStorage.getItem("careerProfile");
            const profile = storedProfile ? JSON.parse(storedProfile) : {
                educationLevel: "Graduate", sectorInterest: "Tech", priorSkills: "Beginner", careerAspiration: "Full Stack Dev"
            };

            const response = await fetch("/api/agent/pathway", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...profile, mode, duration }),
            });

            if (!response.ok) throw new Error("Failed");
            const data = await response.json();

            // Validate data structure roughly
            if (data && data.nodes && data.arrows) {
                setRoadmapData(data);
            } else {
                setRoadmapData(data);
            }
        } catch (error) {
            console.error("Failed to load pathway", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Initial fetch
        fetchPathway();
    }, []);

    // --- AUTO-LAYOUT LOGIC ---
    const { nodes: rfNodes, edges: rfEdges } = useMemo(() => {
        const dataToRender = roadmapData || INITIAL_DEMO_DATA;

        const nodes: Node[] = [];
        const edges: Edge[] = [];

        // Layout Config
        const LEVEL_WIDTH = 320;
        const CHECK_WIDTH = 120;
        const GAP_X = 100;
        const BASE_Y = 250;
        const BRANCH_OFFSET_Y = 320;

        const nodeMap = new Map(dataToRender.nodes.map(n => [n.id, n]));
        const childrenMap = new Map<string, string[]>();

        dataToRender.arrows.forEach(arrow => {
            if (!childrenMap.has(arrow.from)) childrenMap.set(arrow.from, []);
            childrenMap.get(arrow.from)?.push(arrow.to);
        });

        const visited = new Set<string>();
        const rootId = dataToRender.nodes[0]?.id || "L0";
        const queue: { id: string, x: number, y: number }[] = [{ id: rootId, x: 50, y: BASE_Y }];

        while (queue.length > 0) {
            const { id, x, y } = queue.shift()!;

            if (visited.has(id)) continue;
            visited.add(id);

            const dataNode = nodeMap.get(id);
            if (dataNode) {
                nodes.push({
                    id: dataNode.id,
                    type: dataNode.type === "level" ? "roadmapNode" : "checkpointNode",
                    position: { x, y },
                    data: dataNode.type === "level" ? {
                        title: dataNode.role,
                        nsqfLevel: dataNode.nsqf,
                        outcome: dataNode.outcome,
                        skills: dataNode.skills,
                        status: dataNode.status,
                        duration: dataNode.duration
                    } : {
                        label: dataNode.title,
                        status: dataNode.status
                    },
                    draggable: false,
                    connectable: false,
                });
            }

            const children = childrenMap.get(id) || [];
            if (children.length === 1) {
                const childId = children[0];
                const width = dataNode?.type === "level" ? LEVEL_WIDTH : CHECK_WIDTH;
                const nextX = x + width + GAP_X;
                queue.push({ id: childId, x: nextX, y });
            } else if (children.length > 1) {
                children.forEach((childId) => {
                    const width = dataNode?.type === "level" ? LEVEL_WIDTH : CHECK_WIDTH;
                    const nextX = x + width + GAP_X + 50;
                    const arrow = dataToRender.arrows.find(a => a.from === id && a.to === childId);
                    const isAlt = arrow?.style === "dashed";
                    const nextY = isAlt ? y + BRANCH_OFFSET_Y : y;
                    queue.push({ id: childId, x: nextX, y: nextY });
                });
            }
        }

        dataToRender.arrows.forEach(arrow => {
            const isSolid = arrow.style !== "dashed";
            const targetNode = nodeMap.get(arrow.to);
            let color = "#334155";
            if (targetNode?.status === "completed") color = "#10b981";
            else if (targetNode?.status === "current") color = "#6366f1";
            else if (targetNode?.status === "alternative") color = "#fb923c";

            edges.push({
                id: `e-${arrow.from}-${arrow.to}`,
                source: arrow.from,
                target: arrow.to,
                type: isSolid ? "default" : "smoothstep",
                label: arrow.label,
                labelStyle: { fill: "#94a3b8", fontWeight: 700, fontSize: 11, fontFamily: 'sans-serif' },
                labelBgStyle: { fill: "#0f172a", opacity: 0.8 },
                labelBgPadding: [4, 2],
                labelBgBorderRadius: 4,
                animated: targetNode?.status === "current",
                style: { stroke: color, strokeWidth: 2, strokeDasharray: isSolid ? "none" : "5,5", opacity: 0.8 },
                markerEnd: { type: MarkerType.ArrowClosed, color: color }
            });
        });

        return { nodes, edges };
    }, [roadmapData]);

    const [nodes, setNodes, onNodesChange] = useNodesState(rfNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(rfEdges);

    useEffect(() => {
        setNodes(rfNodes);
        setEdges(rfEdges);
    }, [rfNodes, rfEdges]);

    return (
        <div className="w-full h-[600px] bg-slate-950/30 rounded-xl border border-white/5 overflow-hidden relative group backdrop-blur-sm flex flex-col">

            {/* TOP BAR CONTROLS */}
            <div className="absolute top-4 right-4 z-20 flex items-center gap-3">
                <div className="flex items-center gap-2 bg-background/50 backdrop-blur border rounded-md px-2 py-1">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    <Select value={duration} onValueChange={setDuration}>
                        <SelectTrigger className="h-7 border-0 bg-transparent text-xs w-[90px] focus:ring-0 p-0">
                            <SelectValue placeholder="Duration" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="slow">Relaxed</SelectItem>
                            <SelectItem value="standard">Standard</SelectItem>
                            <SelectItem value="fast">Fast Track</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-2 bg-background/50 backdrop-blur border rounded-md px-2 py-1">
                    <Layers className="w-3.5 h-3.5 text-muted-foreground" />
                    <Select value={mode} onValueChange={setMode}>
                        <SelectTrigger className="h-7 border-0 bg-transparent text-xs w-[90px] focus:ring-0 p-0">
                            <SelectValue placeholder="Mode" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="standard">Balanced</SelectItem>
                            <SelectItem value="detailed">Detailed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Button
                    size="sm"
                    variant="secondary"
                    className="h-9 gap-2 shadow-lg bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500/20"
                    onClick={fetchPathway}
                    disabled={loading}
                >
                    {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    {loading ? "Designing..." : "Regenerate"}
                </Button>
            </div>

            <div className="absolute top-4 left-4 z-10 pointer-events-none">
                <h3 className="text-xl font-bold text-foreground/90">Career Journey Map</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                    {roadmapData?.career || "Generating..."}
                    {loading && <span className="text-xs text-indigo-400 animate-pulse ml-2">• AI Architect Working...</span>}
                </p>
            </div>

            <div className="absolute bottom-4 right-4 z-10 flex gap-4 bg-background/90 backdrop-blur p-2 rounded-lg border text-[10px] font-bold uppercase tracking-wider text-muted-foreground shadow-lg pointer-events-none">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>Completed</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>Current</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-700"></div>Locked</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-orange-400 border-dashed"></div>Alternative</div>
            </div>

            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                fitView
                className="bg-transparent"
                minZoom={0.5}
                maxZoom={1.5}
                defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
                proOptions={{ hideAttribution: true }}
            >
                <Background gap={32} size={1} color="#94a3b8" className="opacity-[0.03]" />
                <Controls showInteractive={false} className="bg-background border shadow-none" />
            </ReactFlow>
        </div>
    );
}
