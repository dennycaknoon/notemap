"use client";

import { MindMap } from "@/lib/types";

interface ToolbarProps {
  maps: MindMap[];
  selectedMapId: string;
  mapTitle: string;
  nodeCount: number;
  onSelectMap: (id: string) => void;
  onNewMap: () => void;
  onUpdateTitle: (title: string) => void;
  onExport: () => void;
  onImport: () => void;
  onDeleteMap: () => void;
}

export default function Toolbar({
  maps,
  selectedMapId,
  mapTitle,
  nodeCount,
  onSelectMap,
  onNewMap,
  onUpdateTitle,
  onExport,
  onImport,
  onDeleteMap,
}: ToolbarProps) {
  return (
    <div className="h-12 bg-slate-900/80 backdrop-blur border-b border-slate-800 flex items-center px-4 gap-3 z-30 shrink-0">
      {/* Project name */}
      <span className="text-amber-500 font-bold text-sm tracking-wide mr-1">
        NoteMap
      </span>

      {/* Map title (editable) */}
      <input
        className="bg-transparent text-sm text-slate-200 font-medium border-b border-transparent hover:border-slate-700 focus:border-amber-500 focus:outline-none px-1 py-0.5 w-44 transition-colors"
        value={mapTitle}
        onChange={(e) => onUpdateTitle(e.target.value)}
        placeholder="Map title"
      />

      {/* Node count */}
      <span className="text-xs text-slate-600 whitespace-nowrap">
        {nodeCount} node{nodeCount !== 1 ? "s" : ""}
      </span>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Maps dropdown */}
      <select
        className="bg-slate-800 text-xs text-slate-300 border border-slate-700 rounded px-2 py-1.5 focus:outline-none focus:border-amber-500 transition-colors cursor-pointer"
        value={selectedMapId}
        onChange={(e) => onSelectMap(e.target.value)}
      >
        {maps.map((m) => (
          <option key={m.id} value={m.id}>
            {m.title}
          </option>
        ))}
      </select>

      {/* Action buttons */}
      <button
        onClick={onNewMap}
        className="text-xs text-slate-400 hover:text-amber-400 transition-colors px-2 py-1 rounded"
      >
        New Map
      </button>
      <button
        onClick={onExport}
        className="text-xs text-slate-400 hover:text-amber-400 transition-colors px-2 py-1 rounded"
      >
        Export
      </button>
      <button
        onClick={onImport}
        className="text-xs text-slate-400 hover:text-amber-400 transition-colors px-2 py-1 rounded"
      >
        Import
      </button>
      {maps.length > 1 && (
        <button
          onClick={onDeleteMap}
          className="text-xs text-red-400 hover:text-red-300 transition-colors px-2 py-1 rounded"
        >
          Delete
        </button>
      )}
    </div>
  );
}
