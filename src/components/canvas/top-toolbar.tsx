"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Share2,
  Download,
  Settings,
  Wand2,
  Search,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCanvasStore } from "@/stores/canvas-store";
import { useProjectsStore } from "@/stores/projects-store";
import { useReactFlow } from "@xyflow/react";

export function TopToolbar() {
  const projectId = useCanvasStore((s) => s.projectId);
  const projectName = useCanvasStore((s) => s.projectName);
  const zoom = useCanvasStore((s) => s.zoom);
  const past = useCanvasStore((s) => s.past);
  const future = useCanvasStore((s) => s.future);
  const undo = useCanvasStore((s) => s.undo);
  const redo = useCanvasStore((s) => s.redo);
  const organize = useCanvasStore((s) => s.organize);
  const searchAndHighlight = useCanvasStore((s) => s.searchAndHighlight);
  const renameProject = useProjectsStore((s) => s.renameProject);
  const { zoomIn, zoomOut, fitView, setCenter, getNode } = useReactFlow();

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(projectName);
  const [search, setSearch] = useState("");
  const [showShare, setShowShare] = useState(false);

  useEffect(() => {
    setNameDraft(projectName);
  }, [projectName]);

  const commitName = () => {
    setEditingName(false);
    if (projectId && nameDraft.trim()) {
      renameProject(projectId, nameDraft.trim());
      useCanvasStore.setState({ projectName: nameDraft.trim() });
    }
  };

  const onSearch = useCallback(
    (value: string) => {
      setSearch(value);
      const id = searchAndHighlight(value);
      if (id) {
        const node = getNode(id);
        if (node) {
          const w = (node.measured?.width ?? 200) as number;
          const h = (node.measured?.height ?? 100) as number;
          setCenter(node.position.x + w / 2, node.position.y + h / 2, {
            zoom: 1.1,
            duration: 400,
          });
        }
      }
    },
    [getNode, searchAndHighlight, setCenter]
  );

  return (
    <>
      <header className="absolute left-4 right-4 top-4 z-20 flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur">
          <Link
            href="/projects"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100"
            title="Back to projects"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          {editingName ? (
            <input
              autoFocus
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitName();
                if (e.key === "Escape") setEditingName(false);
              }}
              className="h-8 w-44 rounded-lg border border-blue-300 px-2 text-sm font-semibold outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="h-8 max-w-[200px] truncate rounded-lg px-2 text-sm font-semibold text-gray-900 hover:bg-gray-50"
            >
              {projectName}
            </button>
          )}
          <div className="mx-1 h-5 w-px bg-gray-200" />
          <Button
            variant="ghost"
            size="icon"
            onClick={undo}
            disabled={past.length === 0}
            title="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={redo}
            disabled={future.length === 0}
            title="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </Button>
          <div className="mx-1 h-5 w-px bg-gray-200" />
          <Button variant="ghost" size="icon" onClick={() => zoomOut()} title="Zoom out">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <button
            type="button"
            onClick={() => fitView({ duration: 300, padding: 0.2 })}
            className="min-w-[52px] rounded-lg px-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
          >
            {Math.round(zoom * 100)}%
          </button>
          <Button variant="ghost" size="icon" onClick={() => zoomIn()} title="Zoom in">
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search people…"
            className="h-11 rounded-2xl border-gray-200 bg-white/95 pl-9 shadow-lg backdrop-blur"
          />
        </div>

        <div className="ml-auto flex items-center gap-2 rounded-2xl border border-gray-200 bg-white/95 p-1.5 shadow-lg backdrop-blur">
          <Button variant="secondary" size="sm" onClick={organize}>
            <Wand2 className="h-3.5 w-3.5" />
            Organize
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              // Export placeholder — captures canvas via browser print for MVP
              window.print();
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
          <Button variant="primary" size="sm" onClick={() => setShowShare(true)}>
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
          <Button variant="ghost" size="icon" title="Settings">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {showShare && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setShowShare(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-gray-900">Share whiteboard</h2>
            <p className="mt-1 text-sm text-gray-500">
              Choose who can view or edit this org chart.
            </p>
            <div className="mt-4 space-y-2">
              {(["Private", "Team", "Anyone with link"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className="flex w-full items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-left text-sm hover:bg-gray-50"
                  onClick={() => setShowShare(false)}
                >
                  <span className="font-medium text-gray-800">{opt}</span>
                  <span className="text-xs text-gray-400">Coming soon</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex justify-end">
              <Button variant="secondary" onClick={() => setShowShare(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
