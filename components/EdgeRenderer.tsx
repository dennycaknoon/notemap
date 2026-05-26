"use client";

import { MapNode, MapEdge } from "@/lib/types";

interface EdgeRendererProps {
  nodes: MapNode[];
  edges: MapEdge[];
}

function getCenter(node: MapNode) {
  return { x: node.x + 112, y: node.y + 28 };
}

export default function EdgeRenderer({ nodes, edges }: EdgeRendererProps) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    >
      <defs>
        <marker
          id="edge-arrow"
          markerWidth="8"
          markerHeight="6"
          refX="8"
          refY="3"
          orient="auto"
        >
          <path d="M0,0 L8,3 L0,6" fill="#f59e0b" opacity="0.5" />
        </marker>
      </defs>
      {edges.map((edge) => {
        const fromNode = nodeMap.get(edge.from);
        const toNode = nodeMap.get(edge.to);
        if (!fromNode || !toNode) return null;

        const from = getCenter(fromNode);
        const to = getCenter(toNode);

        // Quadratic bezier curve with control point at midpoint
        const cx = (from.x + to.x) / 2;
        const cy = (from.y + to.y) / 2;

        return (
          <path
            key={edge.id}
            d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
            stroke="rgba(245, 158, 11, 0.4)"
            strokeWidth="2"
            fill="none"
            markerEnd="url(#edge-arrow)"
          />
        );
      })}
    </svg>
  );
}
