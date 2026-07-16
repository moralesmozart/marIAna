export type RelationshipType =
  | "direct_manager"
  | "peer"
  | "dotted_line"
  | "shared_leadership"
  | "rotating_leadership"
  | "committee"
  | "temporary_owner";

export type ConnectorStyle = "orthogonal" | "straight" | "curved";

export type CardColor =
  | "white"
  | "blue"
  | "green"
  | "yellow"
  | "orange"
  | "purple"
  | "gray"
  | "custom";

export type CardKind = "person" | "department" | "team";

export type Tool =
  | "pointer"
  | "hand"
  | "person"
  | "connector"
  | "text"
  | "frame"
  | "comment"
  | "templates";

export type Visibility = "private" | "team" | "link";
export type ShareMode = "read" | "edit";

export interface CardData extends Record<string, unknown> {
  kind: CardKind;
  name: string;
  title: string;
  description: string;
  tags: string[];
  color: CardColor;
  customColor?: string;
  photo?: string;
  notes?: string;
  badge?: number;
  metadata?: Record<string, unknown>;
}

export interface ConnectionData extends Record<string, unknown> {
  relationshipType: RelationshipType;
  label?: string;
  style: ConnectorStyle;
  direction?: "TB" | "BT" | "LR" | "RL";
  startDate?: string;
  endDate?: string;
  metadata?: Record<string, unknown>;
}

export interface CanvasSettings {
  horizontalSpacing: number;
  verticalSpacing: number;
  connectorStyle: ConnectorStyle;
  showGrid: boolean;
}

export interface Project {
  id: string;
  name: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
  visibility: Visibility;
  shareMode: ShareMode;
  settings: CanvasSettings;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export const CARD_COLORS: Record<
  Exclude<CardColor, "custom">,
  { bg: string; border: string; text: string }
> = {
  white: { bg: "#ffffff", border: "#e5e7eb", text: "#111827" },
  blue: { bg: "#eff6ff", border: "#93c5fd", text: "#1e3a8a" },
  green: { bg: "#f0fdf4", border: "#86efac", text: "#14532d" },
  yellow: { bg: "#fefce8", border: "#fde047", text: "#713f12" },
  orange: { bg: "#fff7ed", border: "#fdba74", text: "#7c2d12" },
  purple: { bg: "#faf5ff", border: "#d8b4fe", text: "#581c87" },
  gray: { bg: "#f9fafb", border: "#d1d5db", text: "#111827" },
};

export const DEFAULT_CARD_WIDTH = 280;
export const DEFAULT_CARD_HEIGHT = 120;
export const DEFAULT_DEPT_WIDTH = 160;
export const DEFAULT_DEPT_HEIGHT = 48;

export const DEFAULT_SETTINGS: CanvasSettings = {
  horizontalSpacing: 80,
  verticalSpacing: 80,
  connectorStyle: "orthogonal",
  showGrid: true,
};

export const RELATIONSHIP_LABELS: Record<RelationshipType, string> = {
  direct_manager: "Direct Manager",
  peer: "Peer (no hierarchy)",
  dotted_line: "Dotted Line",
  shared_leadership: "Shared Leadership",
  rotating_leadership: "Rotating Leadership",
  committee: "Committee",
  temporary_owner: "Temporary Owner",
};

/** Relationships that do not imply manager → report hierarchy */
export const NON_HIERARCHICAL: RelationshipType[] = [
  "peer",
  "dotted_line",
  "shared_leadership",
  "rotating_leadership",
  "committee",
];
