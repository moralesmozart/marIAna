"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { PanelRight, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { CARD_COLORS, type CardData } from "@/lib/types";
import { useCanvasStore } from "@/stores/canvas-store";

function Avatar({
  name,
  photo,
  size = "md",
}: {
  name: string;
  photo?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass =
    size === "lg" ? "h-14 w-14" : size === "sm" ? "h-8 w-8" : "h-11 w-11";

  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photo}
        alt={name}
        className={cn(sizeClass, "rounded-full object-cover shrink-0")}
      />
    );
  }

  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={cn(
        sizeClass,
        "rounded-full bg-gray-200 text-gray-500 flex items-center justify-center shrink-0"
      )}
    >
      {initials ? (
        <span className="text-xs font-semibold">{initials}</span>
      ) : (
        <User className="h-5 w-5" />
      )}
    </div>
  );
}

function DetailsButton({ nodeId }: { nodeId: string }) {
  const openSidebar = useCanvasStore((s) => s.openSidebar);
  const isOpen = useCanvasStore((s) => s.sidebarNodeId === nodeId);

  return (
    <button
      type="button"
      title="Open details"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        openSidebar(nodeId);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
      className={cn(
        "nodrag nopan absolute top-1.5 right-1.5 z-30 flex h-6 w-6 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-500 shadow-sm transition-all duration-150",
        "opacity-0 group-hover:opacity-100 focus:opacity-100",
        isOpen && "opacity-100 border-blue-300 bg-blue-50 text-blue-600"
      )}
    >
      <PanelRight className="h-3.5 w-3.5" />
    </button>
  );
}

function QuickAddButtons({ nodeId }: { nodeId: string }) {
  const quickAdd = useCanvasStore((s) => s.quickAdd);
  const tool = useCanvasStore((s) => s.tool);
  if (tool === "connector") return null;

  const dirs = [
    { dir: "top" as const, className: "left-1/2 -top-3 -translate-x-1/2" },
    { dir: "bottom" as const, className: "left-1/2 -bottom-3 -translate-x-1/2" },
    { dir: "left" as const, className: "top-1/2 -left-3 -translate-y-1/2" },
    { dir: "right" as const, className: "top-1/2 -right-3 -translate-y-1/2" },
  ];

  return (
    <>
      {dirs.map(({ dir, className }) => (
        <button
          key={dir}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            quickAdd(nodeId, dir);
          }}
          className={cn(
            "absolute z-20 h-5 w-5 rounded-full bg-blue-600 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center shadow-md hover:bg-blue-700",
            className
          )}
        >
          +
        </button>
      ))}
    </>
  );
}

function CardHandles() {
  const tool = useCanvasStore((s) => s.tool);
  const alwaysShow = tool === "connector";
  const handleClass = cn(
    "!h-3.5 !w-3.5 !bg-blue-500 !border-2 !border-white !rounded-full transition-opacity duration-150",
    alwaysShow
      ? "!opacity-100 !scale-110"
      : "!opacity-0 group-hover:!opacity-100"
  );

  // Source handles on all sides; ConnectionMode.Loose allows any-to-any links
  return (
    <>
      <Handle type="source" position={Position.Top} id="top" className={handleClass} />
      <Handle type="source" position={Position.Bottom} id="bottom" className={handleClass} />
      <Handle type="source" position={Position.Left} id="left" className={handleClass} />
      <Handle type="source" position={Position.Right} id="right" className={handleClass} />
    </>
  );
}

function useOpenOnDoubleClick(nodeId: string) {
  const openSidebar = useCanvasStore((s) => s.openSidebar);
  return (e: React.MouseEvent) => {
    e.stopPropagation();
    openSidebar(nodeId);
  };
}

export function PersonCardNode({
  id,
  data,
  selected,
}: NodeProps<Node<CardData>>) {
  const highlighted = useCanvasStore((s) => s.highlightedNodeId === id);
  const onDblClick = useOpenOnDoubleClick(id);
  const palette =
    data.color === "custom"
      ? {
          bg: data.customColor ?? "#ffffff",
          border: "#d1d5db",
          text: "#111827",
        }
      : CARD_COLORS[data.color];

  const isCompact = data.title.length > 40;

  return (
    <div
      onDoubleClick={onDblClick}
      className={cn(
        "group relative rounded-xl border bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)] transition-shadow duration-200",
        selected || highlighted
          ? "ring-2 ring-blue-500 shadow-md"
          : "hover:shadow-md",
        isCompact ? "w-[320px] min-h-[100px]" : "w-[160px] min-h-[140px]"
      )}
      style={{
        backgroundColor: palette.bg,
        borderColor: selected ? "#3b82f6" : palette.border,
        color: palette.text,
      }}
    >
      {typeof data.badge === "number" && (
        <span className="absolute -top-2 -left-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
          {data.badge}
        </span>
      )}

      <DetailsButton nodeId={id} />
      <QuickAddButtons nodeId={id} />
      <CardHandles />

      {isCompact ? (
        <div className="flex items-center gap-3 p-3 pr-8">
          <Avatar name={data.name} photo={data.photo} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold leading-tight">
              {data.name}
            </p>
            <p className="mt-0.5 line-clamp-2 text-xs text-gray-500 leading-snug">
              {data.title}
            </p>
            {data.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {data.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 p-4 pt-6 text-center">
          <Avatar name={data.name} photo={data.photo} size="lg" />
          <div>
            <p className="text-sm font-semibold leading-tight">{data.name}</p>
            <p className="mt-0.5 text-xs text-gray-500">{data.title}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function DepartmentNode({
  id,
  data,
  selected,
}: NodeProps<Node<CardData>>) {
  const onDblClick = useOpenOnDoubleClick(id);
  const palette =
    data.color === "custom"
      ? {
          bg: data.customColor ?? "#eff6ff",
          border: "#93c5fd",
          text: "#1e3a8a",
        }
      : CARD_COLORS[data.color];

  return (
    <div
      onDoubleClick={onDblClick}
      className={cn(
        "group relative flex min-w-[140px] items-center justify-center rounded-xl border px-4 py-3 pr-8 shadow-sm transition-shadow duration-200",
        selected ? "ring-2 ring-blue-500" : "hover:shadow-md"
      )}
      style={{
        backgroundColor: palette.bg,
        borderColor: selected ? "#3b82f6" : palette.border,
        color: palette.text,
      }}
    >
      {typeof data.badge === "number" && (
        <span className="absolute -top-2 -left-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
          {data.badge}
        </span>
      )}
      <DetailsButton nodeId={id} />
      <QuickAddButtons nodeId={id} />
      <CardHandles />
      <span className="text-sm font-semibold">{data.name}</span>
    </div>
  );
}

export function TeamNode(props: NodeProps<Node<CardData>>) {
  return <DepartmentNode {...props} />;
}
