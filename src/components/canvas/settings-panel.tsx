"use client";

import { useCanvasStore } from "@/stores/canvas-store";
import type { ConnectorStyle } from "@/lib/types";

export function CanvasSettingsPanel() {
  const settings = useCanvasStore((s) => s.settings);
  const setSettings = useCanvasStore((s) => s.setSettings);
  const organize = useCanvasStore((s) => s.organize);

  return (
    <div className="absolute bottom-4 left-20 z-20 w-64 rounded-2xl border border-gray-200 bg-white/95 p-3 shadow-lg backdrop-blur">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
        Spacing
      </p>
      <label className="mb-3 block">
        <div className="mb-1 flex justify-between text-[11px] text-gray-500">
          <span>Horizontal</span>
          <span>{settings.horizontalSpacing}px</span>
        </div>
        <input
          type="range"
          min={50}
          max={500}
          value={settings.horizontalSpacing}
          onChange={(e) => {
            setSettings({ horizontalSpacing: Number(e.target.value) });
            organize();
          }}
          className="w-full accent-blue-600"
        />
      </label>
      <label className="mb-3 block">
        <div className="mb-1 flex justify-between text-[11px] text-gray-500">
          <span>Vertical</span>
          <span>{settings.verticalSpacing}px</span>
        </div>
        <input
          type="range"
          min={40}
          max={500}
          value={settings.verticalSpacing}
          onChange={(e) => {
            setSettings({ verticalSpacing: Number(e.target.value) });
            organize();
          }}
          className="w-full accent-blue-600"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-[11px] text-gray-500">Connectors</span>
        <select
          value={settings.connectorStyle}
          onChange={(e) =>
            setSettings({
              connectorStyle: e.target.value as ConnectorStyle,
            })
          }
          className="h-8 w-full rounded-lg border border-gray-200 bg-white px-2 text-xs outline-none focus:border-blue-500"
        >
          <option value="orthogonal">Orthogonal</option>
          <option value="straight">Straight</option>
          <option value="curved">Curved</option>
        </select>
      </label>
    </div>
  );
}
