"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  SelectionMode,
  useReactFlow,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { PersonCardNode, DepartmentNode, TeamNode } from "./nodes";
import { OrgEdge } from "./org-edge";
import { LeftToolbar } from "./left-toolbar";
import { TopToolbar } from "./top-toolbar";
import { CardSidebar } from "./card-sidebar";
import { CanvasSettingsPanel } from "./settings-panel";
import { ConnectorOptions } from "./connector-options";
import { useCanvasStore } from "@/stores/canvas-store";
import { useProjectsStore } from "@/stores/projects-store";
import type { CardData } from "@/lib/types";

const nodeTypes = {
  person: PersonCardNode,
  department: DepartmentNode,
  team: TeamNode,
};

const edgeTypes = {
  org: OrgEdge,
};

function CanvasInner({ projectId }: { projectId: string }) {
  const {
    nodes,
    edges,
    tool,
    settings,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNodeIds,
    closeSidebar,
    setZoom,
    addPersonAt,
    deleteSelected,
    duplicateSelected,
    undo,
    redo,
    loadProject,
    markClean,
    isDirty,
  } = useCanvasStore();

  const getProject = useProjectsStore((s) => s.getProject);
  const saveCanvas = useProjectsStore((s) => s.saveCanvas);
  const ensureSeed = useProjectsStore((s) => s.ensureSeed);
  const { screenToFlowPosition } = useReactFlow();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    ensureSeed();
    const doc = useProjectsStore.getState().getProject(projectId);
    if (doc) {
      loadProject(
        doc.project.id,
        doc.project.name,
        doc.nodes,
        doc.edges,
        doc.project.settings
      );
    }
  }, [projectId, ensureSeed, loadProject, getProject]);

  useEffect(() => {
    if (!isDirty || !projectId) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const state = useCanvasStore.getState();
      saveCanvas(projectId, state.nodes, state.edges, state.settings);
      markClean();
    }, 600);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [isDirty, nodes, edges, settings, projectId, saveCanvas, markClean]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement;
      const typing =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      if (meta && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if (meta && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        redo();
        return;
      }
      if (typing) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
      }
      if (meta && e.key === "d") {
        e.preventDefault();
        duplicateSelected();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo, deleteSelected, duplicateSelected]);

  const onSelectionChange = useCallback(
    ({ nodes: selected }: { nodes: Node[] }) => {
      setSelectedNodeIds(selected.map((n) => n.id));
    },
    [setSelectedNodeIds]
  );

  const onPaneClick = useCallback(
    (event: React.MouseEvent) => {
      closeSidebar();
      if (tool === "person") {
        const pos = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
        addPersonAt(pos.x - 140, pos.y - 60);
      }
    },
    [tool, screenToFlowPosition, addPersonAt, closeSidebar]
  );

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#f4f5f7]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        onPaneClick={onPaneClick}
        onMove={(_, viewport) => setZoom(viewport.zoom)}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionMode={ConnectionMode.Loose}
        selectionMode={SelectionMode.Partial}
        nodesConnectable
        edgesReconnectable
        elementsSelectable={tool !== "hand"}
        nodesDraggable={tool !== "hand" && tool !== "connector"}
        panOnDrag={tool === "hand" || tool === "connector" ? true : [1, 2]}
        selectionOnDrag={tool === "pointer"}
        panOnScroll
        zoomOnScroll
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.15}
        maxZoom={2.5}
        connectionRadius={40}
        connectionLineStyle={{ stroke: "#3b82f6", strokeWidth: 2 }}
        defaultEdgeOptions={{
          type: "org",
          markerEnd: { type: "arrowclosed", color: "#9ca3af", width: 16, height: 16 },
        }}
        proOptions={{ hideAttribution: true }}
        className={tool === "connector" ? "org-canvas connecting" : "org-canvas"}
      >
        {settings.showGrid && (
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#d1d5db"
          />
        )}
        <MiniMap
          position="bottom-right"
          pannable
          zoomable
          className="!m-4 !rounded-xl !border !border-gray-200 !bg-white/90 !shadow-lg"
          nodeColor={(node) => {
            const d = node.data as CardData;
            if (d?.color === "blue") return "#93c5fd";
            if (d?.color === "yellow") return "#fde047";
            if (d?.color === "purple") return "#d8b4fe";
            return "#e5e7eb";
          }}
        />
        <Controls
          position="bottom-left"
          className="!m-4 !overflow-hidden !rounded-xl !border !border-gray-200 !bg-white !shadow-lg"
          showInteractive={false}
        />
      </ReactFlow>

      <TopToolbar />
      <LeftToolbar />
      <ConnectorOptions />
      <CardSidebar />
      <CanvasSettingsPanel />
    </div>
  );
}

export function OrgCanvas({ projectId }: { projectId: string }) {
  return (
    <ReactFlowProvider>
      <CanvasInner projectId={projectId} />
    </ReactFlowProvider>
  );
}
