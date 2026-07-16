"use client";

import { cn } from "@/lib/utils";
import {
  RELATIONSHIP_LABELS,
  type RelationshipType,
} from "@/lib/types";
import { useCanvasStore } from "@/stores/canvas-store";

const OPTIONS: RelationshipType[] = [
  "peer",
  "direct_manager",
  "dotted_line",
  "shared_leadership",
];

export function ConnectorOptions() {
  const tool = useCanvasStore((s) => s.tool);
  const relationshipType = useCanvasStore((s) => s.relationshipType);
  const setRelationshipType = useCanvasStore((s) => s.setRelationshipType);

  if (tool !== "connector") return null;

  return (
    <div className="absolute left-1/2 top-20 z-20 flex -translate-x-1/2 flex-col items-center gap-2">
      <div className="flex items-center gap-1 rounded-2xl border border-gray-200 bg-white/95 p-1.5 shadow-lg backdrop-blur">
        {OPTIONS.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setRelationshipType(type)}
            className={cn(
              "rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-150",
              relationshipType === type
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            {RELATIONSHIP_LABELS[type]}
          </button>
        ))}
      </div>
      <p className="rounded-full bg-white/90 px-3 py-1 text-[11px] text-gray-500 shadow-sm">
        Drag from a blue handle on one card to another
      </p>
    </div>
  );
}
