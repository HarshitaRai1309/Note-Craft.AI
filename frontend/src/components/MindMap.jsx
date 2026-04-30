import { useState, useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from "reactflow";
import "reactflow/dist/style.css";
import { Maximize2 } from "lucide-react";

function buildGraph(data) {
  const nodes = [];
  const edges = [];

  // Center node
  nodes.push({
    id: "center",
    data: { label: data.centerNode },
    position: { x: 0, y: 0 },
    style: {
      background: "#7c3aed",
      color: "#fff",
      border: "2px solid #a78bfa",
      borderRadius: "50%",
      width: 140,
      height: 140,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Syne, sans-serif",
      fontWeight: "700",
      fontSize: "14px",
      textAlign: "center",
      padding: "12px",
    },
  });

  const branchCount = data.branches.length;

  data.branches.forEach((branch, i) => {
    const angle = (2 * Math.PI * i) / branchCount - Math.PI / 2;
    const radius = 280;
    const bx = Math.cos(angle) * radius;
    const by = Math.sin(angle) * radius;

    nodes.push({
      id: branch.id,
      data: { label: branch.label },
      position: { x: bx, y: by },
      style: {
        background: "#14141f",
        color: "#a78bfa",
        border: "1.5px solid #4c1d95",
        borderRadius: "12px",
        padding: "10px 16px",
        fontFamily: "Inter, sans-serif",
        fontWeight: "500",
        fontSize: "13px",
        textAlign: "center",
        minWidth: "110px",
      },
    });

    edges.push({
      id: `e-center-${branch.id}`,
      source: "center",
      target: branch.id,
      type: "smoothstep",
      style: { stroke: "#6d28d9", strokeWidth: 2 },
      animated: true,
    });

    const childCount = branch.children.length;
    branch.children.forEach((child, j) => {
      const childAngle = angle + (j - (childCount - 1) / 2) * 0.45;
      const childRadius = 200;
      const cx = bx + Math.cos(childAngle) * childRadius;
      const cy = by + Math.sin(childAngle) * childRadius;

      nodes.push({
        id: child.id,
        data: { label: child.label },
        position: { x: cx, y: cy },
        style: {
          background: "#0f0f1a",
          color: "#94a3b8",
          border: "1px solid #1e1e30",
          borderRadius: "8px",
          padding: "8px 12px",
          fontFamily: "Inter, sans-serif",
          fontSize: "12px",
          textAlign: "center",
          minWidth: "90px",
        },
      });

      edges.push({
        id: `e-${branch.id}-${child.id}`,
        source: branch.id,
        target: child.id,
        type: "smoothstep",
        style: { stroke: "#4c1d95", strokeWidth: 1.5 },
      });
    });
  });

  return { nodes, edges };
}

export default function MindMap({ data }) {
  const { nodes: initNodes, edges: initEdges } = buildGraph(data);
  const [nodes, , onNodesChange] = useNodesState(initNodes);
  const [edges, , onEdgesChange] = useEdgesState(initEdges);
  const [rfInstance, setRfInstance] = useState(null);

  const onInit = useCallback((instance) => {
    setRfInstance(instance);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fadeIn">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-200">
            {data.centerNode} — Mind Map
          </h3>
          <p className="text-slate-500 text-xs mt-0.5">
            Drag nodes to rearrange • Scroll to zoom • Use controls below
          </p>
        </div>
      </div>

      <div className="w-full h-[70vh] rounded-2xl overflow-hidden border border-[#1e1e30] relative bg-[#080810]">
        {/* Fit View button */}
        <div className="absolute top-4 right-4 z-10">
          <button
            id="fit-view-btn"
            onClick={() => rfInstance?.fitView({ padding: 0.2 })}
            className="bg-[#14141f] border border-[#1e1e30] text-slate-300 px-3 py-1.5
                       rounded-lg text-sm flex items-center gap-2 hover:bg-[#1a1a28]
                       transition-all duration-200 active:scale-95 cursor-pointer"
          >
            <Maximize2 size={14} />
            Fit View
          </button>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onInit={onInit}
          fitView
          fitViewOptions={{ padding: 0.25 }}
          attributionPosition="bottom-left"
        >
          <Background color="#1e1e30" gap={24} size={1} />
          <Controls
            className="bg-[#14141f] border-[#1e1e30]"
            showInteractive={false}
          />
          <MiniMap
            nodeColor="#7c3aed"
            maskColor="rgba(8,8,16,0.85)"
            style={{
              background: "#0f0f1a",
              border: "1px solid #1e1e30",
              borderRadius: "8px",
            }}
          />
        </ReactFlow>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center gap-6 flex-wrap">
        {[
          { color: "bg-violet-600", label: "Central Topic" },
          { color: "bg-[#14141f] border border-violet-800", label: "Branch" },
          { color: "bg-[#0f0f1a] border border-[#1e1e30]", label: "Subtopic" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${color}`} />
            <span className="text-slate-500 text-xs">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
