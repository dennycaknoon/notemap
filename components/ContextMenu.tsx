"use client";

import { useEffect, useRef } from "react";

const COLORS = [
  { name: "Amber", value: "#f59e0b" },
  { name: "Emerald", value: "#10b981" },
  { name: "Violet", value: "#8b5cf6" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Sky", value: "#0ea5e9" },
  { name: "Slate", value: "#64748b" },
];

interface ContextMenuProps {
  x: number;
  y: number;
  nodeId: string;
  onClose: () => void;
  onEdit: (nodeId: string) => void;
  onChangeColor: (nodeId: string, color: string) => void;
  onAddChild: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
}

export default function ContextMenu({
  x,
  y,
  nodeId,
  onClose,
  onEdit,
  onChangeColor,
  onAddChild,
  onDelete,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const menuX = Math.min(x, window.innerWidth - 200);
  const menuY = Math.min(y, window.innerHeight - 280);

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-48 rounded-lg border border-slate-800 bg-slate-900 shadow-xl py-1"
      style={{ left: menuX, top: menuY }}
    >
      <button
        className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
        onClick={() => {
          onEdit(nodeId);
          onClose();
        }}
      >
        Edit Node
      </button>
      <div className="px-3 py-2 text-sm text-slate-400">
        <div className="mb-1.5 text-xs text-slate-500">Change Color</div>
        <div className="flex gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c.value}
              className="w-5 h-5 rounded-full border border-slate-700 hover:scale-125 transition-transform"
              style={{ backgroundColor: c.value }}
              onClick={() => {
                onChangeColor(nodeId, c.value);
                onClose();
              }}
            />
          ))}
        </div>
      </div>
      <button
        className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
        onClick={() => {
          onAddChild(nodeId);
          onClose();
        }}
      >
        Add Child Node
      </button>
      <hr className="border-slate-800 my-1" />
      <button
        className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-slate-800 transition-colors"
        onClick={() => {
          onDelete(nodeId);
          onClose();
        }}
      >
        Delete Node
      </button>
    </div>
  );
}
