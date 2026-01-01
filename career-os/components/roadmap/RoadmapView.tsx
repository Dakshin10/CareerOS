"use client";

import { useMemo } from "react";
import ReactFlow, {
    Background,
    Controls,
    Edge,
    Node,
    useEdgesState,
    useNodesState,
} from "reactflow";
import "reactflow/dist/style.css";
import PathwayNode from "./CustomNode";
import { GeneratedPathway } from "@/types/career";

const nodeTypes = {
    pathwayNode: PathwayNode,
};

interface RoadmapViewProps {
    pathway: GeneratedPathway;
}

export default function RoadmapView({ pathway }: RoadmapViewProps) {
    // Transform pathway steps into nodes and edges
    const initialNodes: Node[] = pathway.steps.map((step, index) => ({
        id: step.id,
        type: "pathwayNode",
        position: { x: 250, y: index * 200 + 50 }, // Vertical layout
        data: {
            title: step.title,
            nsqfLevel: step.nsqfLevel,
            duration: step.duration,
            certification: step.certification,
            description: step.description,
        },
    }));

    const initialEdges: Edge[] = pathway.steps
        .slice(0, -1)
        .map((step, index) => ({
            id: `e-${step.id}-${pathway.steps[index + 1].id}`,
            source: step.id,
            target: pathway.steps[index + 1].id,
            animated: true,
            style: { stroke: "#2563eb", strokeWidth: 2 },
        }));

    const [nodes, , onNodesChange] = useNodesState(initialNodes);
    const [edges, , onEdgesChange] = useEdgesState(initialEdges);

    return (
        <div className="w-full h-[600px] border rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                fitView
            >
                <Background gap={12} size={1} />
                <Controls />
            </ReactFlow>
        </div>
    );
}
