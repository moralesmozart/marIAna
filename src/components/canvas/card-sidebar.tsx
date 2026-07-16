"use client";

import { useMemo } from "react";
import { Copy, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CARD_COLORS, type CardColor, type CardData } from "@/lib/types";
import { useCanvasStore } from "@/stores/canvas-store";

const COLOR_OPTIONS: Exclude<CardColor, "custom">[] = [
  "white",
  "blue",
  "green",
  "yellow",
  "orange",
  "purple",
  "gray",
];

export function CardSidebar() {
  const sidebarNodeId = useCanvasStore((s) => s.sidebarNodeId);
  const nodes = useCanvasStore((s) => s.nodes);
  const updateCard = useCanvasStore((s) => s.updateCard);
  const deleteSelected = useCanvasStore((s) => s.deleteSelected);
  const duplicateSelected = useCanvasStore((s) => s.duplicateSelected);
  const closeSidebar = useCanvasStore((s) => s.closeSidebar);

  const selected = useMemo(() => {
    if (!sidebarNodeId) return null;
    return nodes.find((n) => n.id === sidebarNodeId) ?? null;
  }, [nodes, sidebarNodeId]);

  if (!selected) return null;

  const data = selected.data;

  const patch = (partial: Partial<CardData>) => {
    updateCard(selected.id, partial);
  };

  return (
    <aside className="absolute bottom-4 right-4 top-20 z-20 flex w-80 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white/95 shadow-xl backdrop-blur">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <h2 className="text-sm font-semibold text-gray-900">Card details</h2>
        <button
          type="button"
          onClick={() => closeSidebar()}
          className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            {data.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.photo}
                alt={data.name}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-lg font-semibold text-gray-500">
                {data.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase() || "?"}
              </div>
            )}
          </div>
          <label className="cursor-pointer">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">
              <Upload className="h-3.5 w-3.5" />
              Upload photo
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === "string") {
                    patch({ photo: reader.result });
                  }
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
        </div>

        <Field label="Name">
          <Input
            value={data.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </Field>

        <Field label="Role">
          <Input
            value={data.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </Field>

        <Field label="Description">
          <Textarea
            value={data.description}
            onChange={(e) => patch({ description: e.target.value })}
            placeholder="Add a short description…"
          />
        </Field>

        <Field label="Tags">
          <Input
            value={data.tags.join(", ")}
            onChange={(e) =>
              patch({
                tags: e.target.value
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean),
              })
            }
            placeholder="Backend, Leadership…"
          />
          {data.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {data.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </Field>

        <Field label="Notes">
          <Textarea
            value={data.notes ?? ""}
            onChange={(e) => patch({ notes: e.target.value })}
            placeholder="Private notes…"
          />
        </Field>

        <Field label="Color">
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                onClick={() => patch({ color })}
                className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                style={{
                  backgroundColor: CARD_COLORS[color].bg,
                  borderColor:
                    data.color === color
                      ? "#3b82f6"
                      : CARD_COLORS[color].border,
                }}
              />
            ))}
          </div>
        </Field>
      </div>

      <div className="flex gap-2 border-t border-gray-100 p-3">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={duplicateSelected}
        >
          <Copy className="h-3.5 w-3.5" />
          Duplicate
        </Button>
        <Button
          variant="danger"
          size="sm"
          className="flex-1"
          onClick={() => {
            deleteSelected();
            closeSidebar();
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </div>
    </aside>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-gray-500">
        {label}
      </span>
      {children}
    </label>
  );
}
