"use client";

import { useRef, useCallback } from "react";
import { MapNode, MapEdge } from "@/lib/types";
import { generateId } from "@/lib/storage";
import NodeCard from "./NodeCard";
import EdgeRenderer from "./EdgeRenderer";

interface MindMapCanvasProps {
  nodes: MapNode[];
  edges: MapEdge[];
  selectedNodeId: string | null;
  onSelectNode: (id: string | null) => void;
  onMoveNode: (id: string, x: number, y: number) => void;
  onAddNode: (node: MapNode) => void;
  onAddEdge: (edge: MapEdge) => void;
  onContextMenu: (e: React.MouseEvent, nodeId: string) => void;
  onToggleCollapse: (id: string) => void;
}

export default function MindMapCanvas({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
  onMoveNode,
  onAddNode,
  onAddEdge,
  onContextMenu,
  onToggleCollapse,
}: MindMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target !== e.currentTarget) return;

      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left + container.scrollLeft - 112;
      const y = e.clientY - rect.top + container.scrollTop - 24;

      const newNode: MapNode = {
        id: generateId(),
        title: "New Node",
        content: "",
        x: Math.max(0, x),
        y: Math.max(0, y),
        color: "#f59e0b",
        parentId: null,
        collapsed: false,
      };

      onAddNode(newNode);
      onSelectNode(newNode.id);
    },
    [onAddNode, onSelectNode]
  );

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        onSelectNode(null);
      }
    },
    [onSelectNode]
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        e.preventDefault();
      }
    },
    []
  );

  // Dynamic canvas size based on node positions
  const padding = 600;
  const defaultSize = 3000;

  const xs = nodes.map((n) => n.x);
  const ys = nodes.map((n) => n.y);

  const minX = xs.length > 0 ? Math.min(...xs) : 0;
  const minY = ys.length > 0 ? Math.min(...ys) : 0;
  const maxX = xs.length > 0 ? Math.max(...xs) : 0;
  const maxY = ys.length > 0 ? Math.max(...ys) : 0;

  const canvasWidth = Math.max(maxX - minX + padding, defaultSize);
  const canvasHeight = Math.max(maxY - minY + padding, defaultSize);

  return (
    <div
      ref={containerRef}
      data-canvas-container
      className="flex-1 overflow-auto relative bg-slate-950/50"
    >
      <div
        className="relative"
        style={{
          width: canvasWidth,
          height: canvasHeight,
          minWidth: defaultSize,
          minHeight: defaultSize,
        }}
        onClick={handleCanvasClick}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
      >
        <EdgeRenderer nodes={nodes} edges={edges} />

        <div className="relative z-10">
          {nodes.map((node) => (
            <NodeCard
              key={node.id}
              node={node}
              isSelected={selectedNodeId === node.id}
              onSelect={onSelectNode}
              onMove={onMoveNode}
              onContextMenu={onContextMenu}
              onToggleCollapse={onToggleCollapse}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
