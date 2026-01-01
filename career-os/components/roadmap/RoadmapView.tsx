"use client";

import { useMemo, useEffect } from "react";
import ReactFlow, {
    Background,
    Controls,
    Edge,
    Node,
    useEdgesState,
    useNodesState,
    MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import RoadmapNodeCard from "@/components/dashboard/RoadmapNodeCard";
import CheckpointNode from "@/components/dashboard/CheckpointNode";
import { GeneratedPathway } from "@/types/career";

const nodeTypes = {
    roadmapNode: RoadmapNodeCard,
    checkpointNode: CheckpointNode,
};

interface RoadmapViewProps {
    pathway: GeneratedPathway;
}

export default function RoadmapView({ pathway }: RoadmapViewProps) {
    const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
        const nodes: Node[] = [];
        const edges: Edge[] = [];
        let xPos = 50;
        const yPos = 150;
        const nodeWidth = 350;
        const checkpointWidth = 150;
        const gap = 100;

        pathway.steps.forEach((step, index) => {
            const isLast = index === pathway.steps.length - 1;
            const isFirst = index === 0;

            // 1. Add Main Career Node
            nodes.push({
                id: step.id,
                type: "roadmapNode",
                position: { x: xPos, y: yPos },
                data: {
                    title: step.title,
                    nsqfLevel: step.nsqfLevel.toString(),
                    status: index === 0 ? "completed" : index === 1 ? "current" : "locked", // MOCK STATUS LOGIC
                    skills: step.skillsAcquired,
                    duration: step.duration,
                    outcome: `L${step.nsqfLevel} Certified Role`
                },
                draggable: false,
                connectable: false,
            });

            // 2. Add Checkpoint Node (if not last)
            if (!isLast) {
                const checkX = xPos + nodeWidth + gap / 2;
                const checkId = `cp-${step.id}`;

                nodes.push({
                    id: checkId,
                    type: "checkpointNode",
                    position: { x: checkX, y: yPos + 100 }, // Offset slightly down for visual flow
                    data: {
                        label: "Skill Assessment",
                        status: index === 0 ? "completed" : "locked"
                    },
                    draggable: false,
                    connectable: false,
                });

                // Link Step -> Checkpoint
                edges.push({
                    id: `e-${step.id}-${checkId}`,
                    source: step.id,
                    target: checkId,
                    type: "smoothstep",
                    animated: index === 0,
                    style: { stroke: index === 0 ? "#10b981" : index === 1 ? "#6366f1" : "#334155", strokeWidth: index === 1 ? 3 : 2 },
                    markerEnd: { type: MarkerType.ArrowClosed, color: index === 0 ? "#10b981" : index === 1 ? "#6366f1" : "#334155" }
                });

                // Link Checkpoint -> Next Step
                const nextStepId = pathway.steps[index + 1].id;
                edges.push({
                    id: `e-${checkId}-${nextStepId}`,
                    source: checkId,
                    target: nextStepId,
                    type: "smoothstep",
                    animated: false,
                    style: { stroke: index === 0 ? "#6366f1" : "#334155", strokeWidth: index === 0 ? 3 : 2 }, // Link to next step is active if previous was completed
                    markerEnd: { type: MarkerType.ArrowClosed, color: index === 0 ? "#6366f1" : "#334155" }
                });

                xPos += nodeWidth + checkpointWidth + gap;
            } else {
                // BRANCHING LOGIC FOR FINAL STEP (Visual Demo)
                // Add an alternative "Future Branch"
                const altX = xPos + nodeWidth + gap;
                const altY = yPos + 300;

                nodes.push({
                    id: "future-alt",
                    type: "roadmapNode",
                    position: { x: altX, y: altY },
                    data: {
                        title: "Specialized Track",
                        nsqfLevel: (step.nsqfLevel + 1).toString(),
                        status: "alternative",
                        skills: ["Specialization", "Leadership"],
                        duration: "6 Months",
                        outcome: "Senior Expert"
                    },
                    draggable: false,
                    connectable: false,
                });

                // Link Last Step -> Alternative
                edges.push({
                    id: `e-${step.id}-future-alt`,
                    source: step.id,
                    target: "future-alt",
                    type: "smoothstep",
                    animated: false,
                    style: { stroke: "#fb923c", strokeWidth: 2, strokeDasharray: "5,5" },
                    markerEnd: { type: MarkerType.ArrowClosed, color: "#fb923c" }
                });
            }
        });

        return { nodes, edges };
    }, [pathway]);

    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

    // Update nodes if pathway changes (important for regeneration)
    useEffect(() => {
        setNodes(initialNodes);
        setEdges(initialEdges);
    }, [initialNodes, initialEdges, setNodes, setEdges]);

    return (
        <div className="w-full h-[600px] border rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 relative">
            <div className="absolute top-4 left-4 z-10 p-2 bg-background/80 backdrop-blur rounded-lg border shadow-sm">
                <span className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Career Journey Map</span>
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
            >
                <Background gap={24} size={1} color="#94a3b8" className="opacity-10" />
                <Controls className="bg-background border shadow-sm" />
            </ReactFlow>
        </div>
    );
}
