"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  type Edge,
  type EdgeProps,
} from "@xyflow/react";
import type { ConnectionData } from "@/lib/types";

export function OrgEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
  style,
}: EdgeProps<Edge<ConnectionData>>) {
  const relationship = data?.relationshipType ?? "direct_manager";
  const connectorStyle = data?.style ?? "orthogonal";

  const pathArgs = {
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  };

  let edgePath = "";
  let labelX = 0;
  let labelY = 0;

  if (connectorStyle === "straight") {
    [edgePath, labelX, labelY] = getStraightPath(pathArgs);
  } else if (connectorStyle === "curved") {
    [edgePath, labelX, labelY] = getBezierPath(pathArgs);
  } else {
    [edgePath, labelX, labelY] = getSmoothStepPath({
      ...pathArgs,
      borderRadius: 12,
    });
  }

  const isDotted =
    relationship === "dotted_line" ||
    relationship === "temporary_owner" ||
    relationship === "rotating_leadership";

  const isShared =
    relationship === "shared_leadership" || relationship === "committee";

  const isPeer = relationship === "peer";
  const showArrow = relationship === "direct_manager";

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={showArrow ? markerEnd : undefined}
        style={{
          stroke: isShared ? "#6366f1" : isPeer ? "#6b7280" : "#9ca3af",
          strokeWidth: isShared || isPeer ? 2 : 1.5,
          strokeDasharray: isDotted ? "6 4" : undefined,
          ...style,
        }}
      />
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-none absolute rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 shadow-sm"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
