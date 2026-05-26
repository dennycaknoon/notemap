export interface MapNode {
  id: string;
  title: string;
  content: string;
  x: number;
  y: number;
  color: string;
  parentId: string | null;
  collapsed: boolean;
}

export interface MapEdge {
  id: string;
  from: string;
  to: string;
}

export interface MindMap {
  id: string;
  title: string;
  nodes: MapNode[];
  edges: MapEdge[];
  createdAt: string;
  updatedAt: string;
}
