"use client";

import { create } from "zustand";
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
} from "@xyflow/react";
import { nanoid } from "nanoid";
import type {
  CardData,
  CanvasSettings,
  ConnectionData,
  RelationshipType,
  Tool,
} from "@/lib/types";
import {
  createPersonCard,
  createDepartmentCard,
} from "@/lib/sample-data";
import { autoLayout } from "@/lib/auto-layout";
import {
  DEFAULT_CARD_HEIGHT,
  DEFAULT_CARD_WIDTH,
  DEFAULT_SETTINGS,
} from "@/lib/types";

const MAX_HISTORY = 50;

interface Snapshot {
  nodes: Node<CardData>[];
  edges: Edge<ConnectionData>[];
}

interface CanvasState {
  projectId: string | null;
  projectName: string;
  nodes: Node<CardData>[];
  edges: Edge<ConnectionData>[];
  settings: CanvasSettings;
  tool: Tool;
  selectedNodeIds: string[];
  sidebarNodeId: string | null;
  relationshipType: RelationshipType;
  past: Snapshot[];
  future: Snapshot[];
  zoom: number;
  searchQuery: string;
  highlightedNodeId: string | null;
  isDirty: boolean;

  loadProject: (
    id: string,
    name: string,
    nodes: Node<CardData>[],
    edges: Edge<ConnectionData>[],
    settings: CanvasSettings
  ) => void;
  setTool: (tool: Tool) => void;
  setZoom: (zoom: number) => void;
  setRelationshipType: (type: RelationshipType) => void;
  setSettings: (partial: Partial<CanvasSettings>) => void;
  setSearchQuery: (query: string) => void;
  clearHighlight: () => void;
  searchAndHighlight: (query: string) => string | null;

  onNodesChange: OnNodesChange<Node<CardData>>;
  onEdgesChange: OnEdgesChange<Edge<ConnectionData>>;
  onConnect: OnConnect;
  setSelectedNodeIds: (ids: string[]) => void;
  openSidebar: (id: string) => void;
  closeSidebar: () => void;

  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  addPersonAt: (x: number, y: number) => string;
  addDepartmentAt: (x: number, y: number, name?: string) => string;
  quickAdd: (
    sourceId: string,
    direction: "top" | "bottom" | "left" | "right"
  ) => void;
  updateCard: (id: string, data: Partial<CardData>) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  organize: () => void;
  markClean: () => void;
}

function cloneSnapshot(nodes: Node<CardData>[], edges: Edge<ConnectionData>[]): Snapshot {
  return {
    nodes: structuredClone(nodes),
    edges: structuredClone(edges),
  };
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  projectId: null,
  projectName: "Untitled",
  nodes: [],
  edges: [],
  settings: { ...DEFAULT_SETTINGS },
  tool: "pointer",
  selectedNodeIds: [],
  sidebarNodeId: null,
  relationshipType: "direct_manager",
  past: [],
  future: [],
  zoom: 1,
  searchQuery: "",
  highlightedNodeId: null,
  isDirty: false,

  loadProject: (id, name, nodes, edges, settings) => {
    set({
      projectId: id,
      projectName: name,
      nodes,
      edges,
      settings: { ...DEFAULT_SETTINGS, ...settings },
      past: [],
      future: [],
      selectedNodeIds: [],
      sidebarNodeId: null,
      tool: "pointer",
      isDirty: false,
      searchQuery: "",
      highlightedNodeId: null,
    });
  },

  setTool: (tool) => set({ tool }),
  setZoom: (zoom) => set({ zoom }),
  setRelationshipType: (relationshipType) => set({ relationshipType }),
  setSettings: (partial) =>
    set((state) => ({
      settings: { ...state.settings, ...partial },
      isDirty: true,
    })),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  clearHighlight: () => set({ highlightedNodeId: null }),

  searchAndHighlight: (query) => {
    const q = query.trim().toLowerCase();
    if (!q) {
      set({ searchQuery: "", highlightedNodeId: null });
      return null;
    }
    const match = get().nodes.find((n) => {
      const d = n.data;
      return (
        d.name.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
    set({
      searchQuery: query,
      highlightedNodeId: match?.id ?? null,
      selectedNodeIds: match ? [match.id] : [],
    });
    return match?.id ?? null;
  },

  pushHistory: () => {
    const { nodes, edges, past } = get();
    set({
      past: [...past.slice(-(MAX_HISTORY - 1)), cloneSnapshot(nodes, edges)],
      future: [],
    });
  },

  undo: () => {
    const { past, nodes, edges, future } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [cloneSnapshot(nodes, edges), ...future],
      nodes: previous.nodes,
      edges: previous.edges,
      isDirty: true,
    });
  },

  redo: () => {
    const { future, nodes, edges, past } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      future: future.slice(1),
      past: [...past, cloneSnapshot(nodes, edges)],
      nodes: next.nodes,
      edges: next.edges,
      isDirty: true,
    });
  },

  onNodesChange: (changes: NodeChange<Node<CardData>>[]) => {
    const structural = changes.some(
      (c) => c.type === "remove" || c.type === "add" || c.type === "replace"
    );
    const positionEnd = changes.some(
      (c) => c.type === "position" && c.dragging === false
    );
    if (structural || positionEnd) {
      get().pushHistory();
    }
    set({
      nodes: applyNodeChanges(changes, get().nodes),
      isDirty: true,
    });
  },

  onEdgesChange: (changes: EdgeChange<Edge<ConnectionData>>[]) => {
    if (changes.some((c) => c.type === "remove" || c.type === "add")) {
      get().pushHistory();
    }
    set({
      edges: applyEdgeChanges(changes, get().edges),
      isDirty: true,
    });
  },

  onConnect: (connection: Connection) => {
    if (!connection.source || !connection.target) return;
    if (connection.source === connection.target) return;
    get().pushHistory();
    const { relationshipType, settings } = get();
    const nonHierarchical = [
      "peer",
      "dotted_line",
      "shared_leadership",
      "rotating_leadership",
      "committee",
    ].includes(relationshipType);
    const edge: Edge<ConnectionData> = {
      ...connection,
      id: nanoid(),
      type: "org",
      data: {
        relationshipType,
        style: settings.connectorStyle,
      },
      // Peer / non-hierarchical links have no arrowhead
      markerEnd: nonHierarchical
        ? undefined
        : { type: "arrowclosed", color: "#9ca3af", width: 16, height: 16 },
    };
    set({
      edges: addEdge(edge, get().edges),
      isDirty: true,
    });
  },

  setSelectedNodeIds: (selectedNodeIds) => set({ selectedNodeIds }),

  openSidebar: (id) =>
    set({ sidebarNodeId: id, selectedNodeIds: [id] }),

  closeSidebar: () => set({ sidebarNodeId: null }),

  addPersonAt: (x, y) => {
    get().pushHistory();
    const id = nanoid();
    const node: Node<CardData> = {
      id,
      type: "person",
      position: { x, y },
      data: createPersonCard(),
      style: { width: DEFAULT_CARD_WIDTH, height: DEFAULT_CARD_HEIGHT },
    };
    set({
      nodes: [...get().nodes, node],
      selectedNodeIds: [id],
      isDirty: true,
      tool: "pointer",
    });
    return id;
  },

  addDepartmentAt: (x, y, name = "Department") => {
    get().pushHistory();
    const id = nanoid();
    const node: Node<CardData> = {
      id,
      type: "department",
      position: { x, y },
      data: createDepartmentCard(name, "blue"),
      style: { width: 160, height: 48 },
    };
    set({
      nodes: [...get().nodes, node],
      selectedNodeIds: [id],
      isDirty: true,
    });
    return id;
  },

  quickAdd: (sourceId, direction) => {
    const source = get().nodes.find((n) => n.id === sourceId);
    if (!source) return;
    get().pushHistory();

    const gapX = get().settings.horizontalSpacing + DEFAULT_CARD_WIDTH;
    const gapY = get().settings.verticalSpacing + DEFAULT_CARD_HEIGHT;
    const offsets = {
      top: { x: 0, y: -gapY },
      bottom: { x: 0, y: gapY },
      left: { x: -gapX, y: 0 },
      right: { x: gapX, y: 0 },
    } as const;

    const offset = offsets[direction];
    const id = nanoid();
    const node: Node<CardData> = {
      id,
      type: "person",
      position: {
        x: source.position.x + offset.x,
        y: source.position.y + offset.y,
      },
      data: createPersonCard(),
      style: { width: DEFAULT_CARD_WIDTH, height: DEFAULT_CARD_HEIGHT },
    };

    const isUp = direction === "top";
    const edge: Edge<ConnectionData> = {
      id: nanoid(),
      source: isUp ? id : sourceId,
      target: isUp ? sourceId : id,
      type: "org",
      data: {
        relationshipType: "direct_manager",
        style: get().settings.connectorStyle,
      },
    };

    set({
      nodes: [...get().nodes, node],
      edges: [...get().edges, edge],
      selectedNodeIds: [id],
      isDirty: true,
    });
  },

  updateCard: (id, data) => {
    get().pushHistory();
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      ),
      isDirty: true,
    });
  },

  deleteSelected: () => {
    const { selectedNodeIds, nodes, edges } = get();
    if (selectedNodeIds.length === 0) return;
    get().pushHistory();
    const idSet = new Set(selectedNodeIds);
    set({
      nodes: nodes.filter((n) => !idSet.has(n.id)),
      edges: edges.filter(
        (e) => !idSet.has(e.source) && !idSet.has(e.target)
      ),
      selectedNodeIds: [],
      isDirty: true,
    });
  },

  duplicateSelected: () => {
    const { selectedNodeIds, nodes } = get();
    if (selectedNodeIds.length === 0) return;
    get().pushHistory();
    const idSet = new Set(selectedNodeIds);
    const clones: Node<CardData>[] = nodes
      .filter((n) => idSet.has(n.id))
      .map((n) => ({
        ...structuredClone(n),
        id: nanoid(),
        position: { x: n.position.x + 40, y: n.position.y + 40 },
        selected: true,
      }));
    set({
      nodes: [
        ...nodes.map((n) => ({ ...n, selected: false })),
        ...clones,
      ],
      selectedNodeIds: clones.map((c) => c.id),
      isDirty: true,
    });
  },

  organize: () => {
    get().pushHistory();
    const laidOut = autoLayout(get().nodes, get().edges, get().settings);
    set({ nodes: laidOut, isDirty: true });
  },

  markClean: () => set({ isDirty: false }),
}));
