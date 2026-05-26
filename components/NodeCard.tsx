"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { MapNode } from "@/lib/types";

interface NodeCardProps {
  node: MapNode;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onContextMenu: (e: React.MouseEvent, nodeId: string) => void;
  onToggleCollapse: (id: string) => void;
}

export default function NodeCard({
  node,
  isSelected,
  onSelect,
  onMove,
  onContextMenu,
  onToggleCollapse,
}: NodeCardProps) {
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({
    startX: 0,
    startY: 0,
    nodeX: 0,
    nodeY: 0,
    scrollLeft: 0,
    scrollTop: 0,
    container: null as HTMLElement | null,
  });

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelect(node.id);

      const container = (e.currentTarget as HTMLElement).closest(
        "[data-canvas-container]"
      ) as HTMLElement;
      if (!container) return;

      setDragging(true);
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        nodeX: node.x,
        nodeY: node.y,
        scrollLeft: container.scrollLeft,
        scrollTop: container.scrollTop,
        container,
      };
    },
    [node.id, node.x, node.y, onSelect]
  );

  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { startX, startY, nodeX, nodeY, scrollLeft, scrollTop, container } =
        dragRef.current;
      if (!container) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const dScrollX = container.scrollLeft - scrollLeft;
      const dScrollY = container.scrollTop - scrollTop;

      onMove(node.id, nodeX + dx + dScrollX, nodeY + dy + dScrollY);
    };

    const handleMouseUp = () => {
      setDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging, node.id, onMove]);

  return (
    <div
      className={`absolute w-56 rounded-lg border cursor-pointer select-none transition-shadow ${
        isSelected
          ? "border-amber-500 shadow-[0_0_16px_rgba(245,158,11,0.25)]"
          : "border-slate-800 hover:border-slate-700"
      } ${dragging ? "shadow-xl opacity-90" : ""}`}
      style={{
        left: node.x,
        top: node.y,
        backgroundColor: "#1e293b",
        zIndex: isSelected ? 20 : 10,
      }}
      onContextMenu={(e) => onContextMenu(e, node.id)}
    >
      {/* Header drag handle */}
      <div
        className="flex items-center gap-2 px-3 py-2.5 rounded-t-lg cursor-grab active:cursor-grabbing"
        style={{ borderLeft: `4px solid ${node.color}` }}
        onMouseDown={handleMouseDown}
      >
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-slate-200 truncate">
            {node.title}
          </div>
          {node.parentId && (
            <div className="text-[10px] text-amber-500/40 uppercase tracking-wider">
              node
            </div>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse(node.id);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          className="text-slate-500 hover:text-slate-300 text-xs p-0.5 rounded transition-colors"
          tabIndex={-1}
        >
          {node.collapsed ? "▸" : "▾"}
        </button>
      </div>

      {/* Content */}
      {!node.collapsed && (
        <div className="px-3 pb-3 pt-1">
          {node.content ? (
            <p className="text-xs text-slate-500 line-clamp-2">{node.content}</p>
          ) : (
            <p className="text-xs text-slate-700 italic">No content</p>
          )}
        </div>
      )}
    </div>
  );
}
