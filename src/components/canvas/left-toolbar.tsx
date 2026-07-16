"use client";

import {
  MousePointer2,
  Hand,
  UserPlus,
  GitBranch,
  Type,
  Frame,
  MessageSquare,
  LayoutTemplate,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tool } from "@/lib/types";
import { useCanvasStore } from "@/stores/canvas-store";

const TOOLS: { id: Tool; icon: React.ElementType; label: string }[] = [
  { id: "pointer", icon: MousePointer2, label: "Select" },
  { id: "hand", icon: Hand, label: "Pan" },
  { id: "person", icon: UserPlus, label: "Add Person" },
  { id: "connector", icon: GitBranch, label: "Connector" },
  { id: "text", icon: Type, label: "Text" },
  { id: "frame", icon: Frame, label: "Frame" },
  { id: "comment", icon: MessageSquare, label: "Comment" },
  { id: "templates", icon: LayoutTemplate, label: "Templates" },
];

export function LeftToolbar() {
  const tool = useCanvasStore((s) => s.tool);
  const setTool = useCanvasStore((s) => s.setTool);
  const setRelationshipType = useCanvasStore((s) => s.setRelationshipType);

  return (
    <aside className="absolute left-4 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-1 rounded-2xl border border-gray-200 bg-white/95 p-1.5 shadow-lg backdrop-blur">
      {TOOLS.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          type="button"
          title={label}
          onClick={() => {
            setTool(id);
            if (id === "connector") setRelationshipType("peer");
            if (id === "pointer") setRelationshipType("direct_manager");
          }}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200",
            tool === id
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          )}
        >
          <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
        </button>
      ))}
    </aside>
  );
}
