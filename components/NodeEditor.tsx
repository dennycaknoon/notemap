"use client";

import { MapNode, MindMap } from "@/lib/types";

interface NodeEditorProps {
  node: MapNode;
  map: MindMap;
  onUpdate: (id: string, updates: Partial<MapNode>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const COLORS = [
  { name: "Amber", value: "#f59e0b" },
  { name: "Emerald", value: "#10b981" },
  { name: "Violet", value: "#8b5cf6" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Sky", value: "#0ea5e9" },
  { name: "Slate", value: "#64748b" },
];

export default function NodeEditor({
  node,
  map,
  onUpdate,
  onDelete,
  onClose,
}: NodeEditorProps) {
  return (
    <div className="w-80 border-l border-slate-800 bg-slate-900/95 backdrop-blur p-4 flex flex-col gap-4 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-slate-200">Edit Node</h3>
        <button
          onClick={onClose}
          className="text-slate-500 hover:text-slate-300 text-lg leading-none px-1 rounded transition-colors"
        >
          &times;
        </button>
      </div>

      {/* Title */}
      <div>
        <label className="text-xs text-slate-500 mb-1.5 block">Title</label>
        <input
          className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
          value={node.title}
          onChange={(e) => onUpdate(node.id, { title: e.target.value })}
          placeholder="Node title"
        />
      </div>

      {/* Content */}
      <div>
        <label className="text-xs text-slate-500 mb-1.5 block">Content</label>
        <textarea
          className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-500 transition-colors resize-none"
          rows={6}
          value={node.content}
          onChange={(e) => onUpdate(node.id, { content: e.target.value })}
          placeholder="Add notes here..."
        />
      </div>

      {/* Color */}
      <div>
        <label className="text-xs text-slate-500 mb-2 block">Color</label>
        <div className="flex gap-2">
          {COLORS.map((c) => (
            <button
              key={c.value}
              className={`w-7 h-7 rounded-full border-2 transition-all ${
                node.color === c.value
                  ? "border-white scale-110 shadow-sm"
                  : "border-transparent hover:scale-110"
              }`}
              style={{ backgroundColor: c.value }}
              onClick={() => onUpdate(node.id, { color: c.value })}
              title={c.name}
            />
          ))}
        </div>
      </div>

      {/* Parent selector */}
      <div>
        <label className="text-xs text-slate-500 mb-1.5 block">
          Parent Node
        </label>
        <select
          className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
          value={node.parentId || ""}
          onChange={(e) =>
            onUpdate(node.id, { parentId: e.target.value || null })
          }
        >
          <option value="">None (Root Node)</option>
          {map.nodes
            .filter((n) => n.id !== node.id)
            .map((n) => (
              <option key={n.id} value={n.id}>
                {n.title}
              </option>
            ))}
        </select>
      </div>

      {/* Delete button */}
      <div className="border-t border-slate-800 pt-4 mt-2">
        <button
          onClick={() => {
            onDelete(node.id);
            onClose();
          }}
          className="w-full text-sm text-red-400 hover:text-red-300 bg-slate-800 hover:bg-slate-700 rounded px-3 py-2 transition-colors"
        >
          Delete Node
        </button>
      </div>
    </div>
  );
}
