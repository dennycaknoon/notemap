"use client";

import { useReducer, useEffect, useCallback } from "react";
import { MindMap, MapNode, MapEdge } from "@/lib/types";
import { loadMindMaps, saveMindMaps, generateId } from "@/lib/storage";
import { sampleMindMap } from "@/lib/sampleData";
import Toolbar from "@/components/Toolbar";
import MindMapCanvas from "@/components/MindMapCanvas";
import NodeEditor from "@/components/NodeEditor";
import ContextMenu from "@/components/ContextMenu";

/* ─── State & Reducer ─── */

interface ContextMenuState {
  x: number;
  y: number;
  nodeId: string;
}

interface AppState {
  maps: MindMap[];
  selectedMapId: string;
  selectedNodeId: string | null;
  editorOpen: boolean;
  contextMenu: ContextMenuState | null;
}

type Action =
  | { type: "SET_MAPS"; payload: MindMap[] }
  | { type: "ADD_MAP"; payload: MindMap }
  | { type: "DELETE_MAP"; payload: string }
  | { type: "SELECT_MAP"; payload: string }
  | { type: "UPDATE_MAP_TITLE"; payload: string }
  | { type: "ADD_NODE"; payload: MapNode }
  | { type: "DELETE_NODE"; payload: string }
  | { type: "UPDATE_NODE"; payload: { id: string; updates: Partial<MapNode> } }
  | { type: "MOVE_NODE"; payload: { id: string; x: number; y: number } }
  | { type: "SELECT_NODE"; payload: string | null }
  | { type: "SET_EDITOR"; payload: boolean }
  | { type: "SET_CONTEXT_MENU"; payload: ContextMenuState | null }
  | { type: "TOGGLE_COLLAPSE"; payload: string }
  | { type: "ADD_EDGE"; payload: MapEdge };

const initialAppState: AppState = {
  maps: [],
  selectedMapId: "",
  selectedNodeId: null,
  editorOpen: false,
  contextMenu: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_MAPS":
      return { ...state, maps: action.payload };

    case "ADD_MAP":
      return {
        ...state,
        maps: [...state.maps, action.payload],
        selectedMapId: action.payload.id,
        selectedNodeId: null,
        editorOpen: false,
        contextMenu: null,
      };

    case "DELETE_MAP": {
      const remaining = state.maps.filter((m) => m.id !== action.payload);
      return {
        ...state,
        maps: remaining,
        selectedMapId: remaining[0]?.id || "",
        selectedNodeId: null,
        editorOpen: false,
        contextMenu: null,
      };
    }

    case "SELECT_MAP":
      return {
        ...state,
        selectedMapId: action.payload,
        selectedNodeId: null,
        editorOpen: false,
        contextMenu: null,
      };

    case "UPDATE_MAP_TITLE":
      return {
        ...state,
        maps: state.maps.map((m) =>
          m.id === state.selectedMapId ? { ...m, title: action.payload } : m
        ),
      };

    case "ADD_NODE":
      return {
        ...state,
        maps: state.maps.map((m) =>
          m.id === state.selectedMapId
            ? { ...m, nodes: [...m.nodes, action.payload] }
            : m
        ),
      };

    case "DELETE_NODE": {
      const nodeId = action.payload;
      return {
        ...state,
        selectedNodeId:
          state.selectedNodeId === nodeId ? null : state.selectedNodeId,
        editorOpen:
          state.selectedNodeId === nodeId ? false : state.editorOpen,
        maps: state.maps.map((m) =>
          m.id === state.selectedMapId
            ? {
                ...m,
                nodes: m.nodes.filter((n) => n.id !== nodeId),
                edges: m.edges.filter(
                  (e) => e.from !== nodeId && e.to !== nodeId
                ),
              }
            : m
        ),
      };
    }

    case "UPDATE_NODE":
      return {
        ...state,
        maps: state.maps.map((m) =>
          m.id === state.selectedMapId
            ? {
                ...m,
                nodes: m.nodes.map((n) =>
                  n.id === action.payload.id
                    ? { ...n, ...action.payload.updates }
                    : n
                ),
              }
            : m
        ),
      };

    case "MOVE_NODE":
      return {
        ...state,
        maps: state.maps.map((m) =>
          m.id === state.selectedMapId
            ? {
                ...m,
                nodes: m.nodes.map((n) =>
                  n.id === action.payload.id
                    ? { ...n, x: action.payload.x, y: action.payload.y }
                    : n
                ),
              }
            : m
        ),
      };

    case "SELECT_NODE":
      return { ...state, selectedNodeId: action.payload, contextMenu: null };

    case "SET_EDITOR":
      return { ...state, editorOpen: action.payload };

    case "SET_CONTEXT_MENU":
      return { ...state, contextMenu: action.payload };

    case "TOGGLE_COLLAPSE":
      return {
        ...state,
        maps: state.maps.map((m) =>
          m.id === state.selectedMapId
            ? {
                ...m,
                nodes: m.nodes.map((n) =>
                  n.id === action.payload
                    ? { ...n, collapsed: !n.collapsed }
                    : n
                ),
              }
            : m
        ),
      };

    case "ADD_EDGE":
      return {
        ...state,
        maps: state.maps.map((m) =>
          m.id === state.selectedMapId
            ? { ...m, edges: [...m.edges, action.payload] }
            : m
        ),
      };

    default:
      return state;
  }
}

/* ─── Page Component ─── */

export default function Home() {
  const [state, dispatch] = useReducer(reducer, initialAppState);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = loadMindMaps();
    if (saved.length > 0) {
      dispatch({ type: "SET_MAPS", payload: saved });
      dispatch({ type: "SELECT_MAP", payload: saved[0].id });
    } else {
      dispatch({ type: "ADD_MAP", payload: sampleMindMap });
    }
  }, []);

  // Save to localStorage whenever maps change
  useEffect(() => {
    if (state.maps.length === 0) return;
    const mapsToSave = state.maps.map((m) => ({
      ...m,
      updatedAt:
        m.id === state.selectedMapId
          ? new Date().toISOString()
          : m.updatedAt,
    }));
    saveMindMaps(mapsToSave);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.maps]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dispatch({ type: "SET_EDITOR", payload: false });
        dispatch({ type: "SET_CONTEXT_MENU", payload: null });
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        state.selectedNodeId &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        dispatch({ type: "DELETE_NODE", payload: state.selectedNodeId });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [state.selectedNodeId]);

  const currentMap = state.maps.find(
    (m) => m.id === state.selectedMapId
  );
  const selectedNode = currentMap?.nodes.find(
    (n) => n.id === state.selectedNodeId
  );

  /* ─── Handlers ─── */

  const handleNewMap = useCallback(() => {
    const rootId = generateId();
    const newMap: MindMap = {
      id: generateId(),
      title: "Untitled Map",
      nodes: [
        {
          id: rootId,
          title: "Root",
          content: "Main topic",
          x: 600,
          y: 300,
          color: "#f59e0b",
          parentId: null,
          collapsed: false,
        },
      ],
      edges: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: "ADD_MAP", payload: newMap });
  }, []);

  const handleExport = useCallback(() => {
    if (!currentMap) return;
    const blob = new Blob([JSON.stringify(currentMap, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentMap.title.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [currentMap]);

  const handleImport = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const map = JSON.parse(ev.target?.result as string) as MindMap;
          map.id = generateId();
          // Reset IDs to avoid conflicts
          const idMap = new Map<string, string>();
          map.nodes = map.nodes.map((n) => {
            const newId = generateId();
            idMap.set(n.id, newId);
            return { ...n, id: newId };
          });
          map.edges = map.edges.map((e) => ({
            ...e,
            id: generateId(),
            from: idMap.get(e.from) || e.from,
            to: idMap.get(e.to) || e.to,
          }));
          map.createdAt = new Date().toISOString();
          map.updatedAt = new Date().toISOString();
          dispatch({ type: "ADD_MAP", payload: map });
        } catch {
          alert("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, []);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      e.preventDefault();
      e.stopPropagation();
      dispatch({
        type: "SET_CONTEXT_MENU",
        payload: { x: e.clientX, y: e.clientY, nodeId },
      });
    },
    []
  );

  const handleAddNode = useCallback(
    (node: MapNode) => {
      dispatch({ type: "ADD_NODE", payload: node });
    },
    []
  );

  const handleAddEdge = useCallback(
    (edge: MapEdge) => {
      dispatch({ type: "ADD_EDGE", payload: edge });
    },
    []
  );

  const handleAddChild = useCallback(
    (parentId: string) => {
      const parent = currentMap?.nodes.find((n) => n.id === parentId);
      if (!parent) return;

      const siblings =
        currentMap?.nodes.filter((n) => n.parentId === parentId) || [];
      const offsetY = siblings.length * 80;

      const childId = generateId();
      const childNode: MapNode = {
        id: childId,
        title: "New Child",
        content: "",
        x: parent.x + 260,
        y: parent.y + offsetY,
        color: "#64748b",
        parentId,
        collapsed: false,
      };
      const edge: MapEdge = {
        id: generateId(),
        from: parentId,
        to: childId,
      };
      dispatch({ type: "ADD_NODE", payload: childNode });
      dispatch({ type: "ADD_EDGE", payload: edge });
      dispatch({ type: "SELECT_NODE", payload: childId });
      dispatch({ type: "SET_EDITOR", payload: true });
    },
    [currentMap]
  );

  const handleChangeColor = useCallback(
    (nodeId: string, color: string) => {
      dispatch({
        type: "UPDATE_NODE",
        payload: { id: nodeId, updates: { color } },
      });
    },
    []
  );

  const handleEditNode = useCallback((nodeId: string) => {
    dispatch({ type: "SELECT_NODE", payload: nodeId });
    dispatch({ type: "SET_EDITOR", payload: true });
  }, []);

  const handleDeleteMap = useCallback(() => {
    if (state.maps.length > 1 && window.confirm("Delete this map?")) {
      dispatch({ type: "DELETE_MAP", payload: state.selectedMapId });
    }
  }, [state.maps.length, state.selectedMapId]);

  return (
    <div className="h-screen flex flex-col bg-slate-950 overflow-hidden">
      <Toolbar
        maps={state.maps}
        selectedMapId={state.selectedMapId}
        mapTitle={currentMap?.title || ""}
        nodeCount={currentMap?.nodes.length || 0}
        onSelectMap={(id) =>
          dispatch({ type: "SELECT_MAP", payload: id })
        }
        onNewMap={handleNewMap}
        onUpdateTitle={(title) =>
          dispatch({ type: "UPDATE_MAP_TITLE", payload: title })
        }
        onExport={handleExport}
        onImport={handleImport}
        onDeleteMap={handleDeleteMap}
      />
      <div className="flex flex-1 overflow-hidden">
        <MindMapCanvas
          nodes={currentMap?.nodes || []}
          edges={currentMap?.edges || []}
          selectedNodeId={state.selectedNodeId}
          onSelectNode={(id) => {
            dispatch({ type: "SELECT_NODE", payload: id });
            if (id) dispatch({ type: "SET_EDITOR", payload: true });
          }}
          onMoveNode={(id, x, y) =>
            dispatch({ type: "MOVE_NODE", payload: { id, x, y } })
          }
          onAddNode={handleAddNode}
          onAddEdge={handleAddEdge}
          onContextMenu={handleContextMenu}
          onToggleCollapse={(id) =>
            dispatch({ type: "TOGGLE_COLLAPSE", payload: id })
          }
        />
        {state.editorOpen && selectedNode && currentMap && (
          <NodeEditor
            node={selectedNode}
            map={currentMap}
            onUpdate={(id, updates) =>
              dispatch({
                type: "UPDATE_NODE",
                payload: { id, updates },
              })
            }
            onDelete={(id) =>
              dispatch({ type: "DELETE_NODE", payload: id })
            }
            onClose={() => {
              dispatch({ type: "SET_EDITOR", payload: false });
              dispatch({ type: "SELECT_NODE", payload: null });
            }}
          />
        )}
      </div>
      {state.contextMenu && (
        <ContextMenu
          x={state.contextMenu.x}
          y={state.contextMenu.y}
          nodeId={state.contextMenu.nodeId}
          onClose={() =>
            dispatch({ type: "SET_CONTEXT_MENU", payload: null })
          }
          onEdit={handleEditNode}
          onChangeColor={handleChangeColor}
          onAddChild={handleAddChild}
          onDelete={(nodeId) =>
            dispatch({ type: "DELETE_NODE", payload: nodeId })
          }
        />
      )}
    </div>
  );
}
