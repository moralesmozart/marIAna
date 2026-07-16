import { nanoid } from "nanoid";
import type { Edge, Node } from "@xyflow/react";
import type { CardData, ConnectionData, Project } from "./types";
import { DEFAULT_SETTINGS } from "./types";

export function createPersonCard(
  overrides: Partial<CardData> & { name?: string } = {}
): CardData {
  return {
    kind: "person",
    name: overrides.name ?? "New Person",
    title: overrides.title ?? "Role",
    description: overrides.description ?? "",
    tags: overrides.tags ?? [],
    color: overrides.color ?? "white",
    customColor: overrides.customColor,
    photo: overrides.photo,
    notes: overrides.notes ?? "",
    badge: overrides.badge,
    metadata: overrides.metadata ?? {},
  };
}

export function createDepartmentCard(
  name: string,
  color: CardData["color"] = "blue",
  badge?: number
): CardData {
  return {
    kind: "department",
    name,
    title: "",
    description: "",
    tags: [],
    color,
    badge,
    metadata: {},
  };
}

export function createTeamCard(
  name: string,
  color: CardData["color"] = "yellow",
  badge?: number
): CardData {
  return {
    kind: "team",
    name,
    title: "",
    description: "",
    tags: [],
    color,
    badge,
    metadata: {},
  };
}

export function createSampleProductOrg(): {
  nodes: Node<CardData>[];
  edges: Edge<ConnectionData>[];
} {
  const product = nanoid();
  const mariana = nanoid();
  const qualidade = nanoid();
  const assistencia = nanoid();
  const delis = nanoid();
  const gabrielle = nanoid();
  const anailton = nanoid();

  const nodes: Node<CardData>[] = [
    {
      id: product,
      type: "department",
      position: { x: 320, y: 40 },
      data: createDepartmentCard("Product", "blue", 1),
      style: { width: 160, height: 48 },
    },
    {
      id: mariana,
      type: "person",
      position: { x: 260, y: 160 },
      data: createPersonCard({
        name: "Mariana Veiga",
        title: "Coordenadora da Qualidade e Assistência Técnica",
        color: "white",
        badge: 2,
        tags: ["Leadership", "Quality"],
      }),
      style: { width: 320, height: 100 },
    },
    {
      id: qualidade,
      type: "team",
      position: { x: 120, y: 320 },
      data: createTeamCard("Qualidade", "yellow"),
      style: { width: 140, height: 44 },
    },
    {
      id: assistencia,
      type: "team",
      position: { x: 420, y: 320 },
      data: createTeamCard("Assistência técnica", "purple", 2),
      style: { width: 180, height: 44 },
    },
    {
      id: delis,
      type: "person",
      position: { x: 80, y: 420 },
      data: createPersonCard({
        name: "Délis Mota",
        title: "Assistente",
        color: "white",
      }),
      style: { width: 160, height: 140 },
    },
    {
      id: gabrielle,
      type: "person",
      position: { x: 300, y: 420 },
      data: createPersonCard({
        name: "Gabrielle Lopreato",
        title: "Assistente",
        color: "white",
      }),
      style: { width: 160, height: 140 },
    },
    {
      id: anailton,
      type: "person",
      position: { x: 190, y: 620 },
      data: createPersonCard({
        name: "Anailton",
        title: "Técnico",
        color: "white",
      }),
      style: { width: 160, height: 140 },
    },
  ];

  const edges: Edge<ConnectionData>[] = [
    {
      id: nanoid(),
      source: product,
      target: mariana,
      type: "org",
      data: {
        relationshipType: "direct_manager",
        style: "orthogonal",
      },
    },
    {
      id: nanoid(),
      source: mariana,
      target: qualidade,
      type: "org",
      data: {
        relationshipType: "direct_manager",
        style: "orthogonal",
      },
    },
    {
      id: nanoid(),
      source: mariana,
      target: assistencia,
      type: "org",
      data: {
        relationshipType: "direct_manager",
        style: "orthogonal",
      },
    },
    {
      id: nanoid(),
      source: qualidade,
      target: delis,
      type: "org",
      data: {
        relationshipType: "direct_manager",
        style: "orthogonal",
      },
    },
    {
      id: nanoid(),
      source: assistencia,
      target: gabrielle,
      type: "org",
      data: {
        relationshipType: "direct_manager",
        style: "orthogonal",
      },
    },
    {
      id: nanoid(),
      source: delis,
      target: gabrielle,
      type: "org",
      sourceHandle: "right",
      targetHandle: "left",
      data: {
        relationshipType: "shared_leadership",
        style: "orthogonal",
        label: "Shared",
      },
    },
    {
      id: nanoid(),
      source: delis,
      target: anailton,
      type: "org",
      data: {
        relationshipType: "shared_leadership",
        style: "orthogonal",
      },
    },
    {
      id: nanoid(),
      source: gabrielle,
      target: anailton,
      type: "org",
      data: {
        relationshipType: "shared_leadership",
        style: "orthogonal",
      },
    },
  ];

  return { nodes, edges };
}

export function createEmptyProject(name: string, owner: string): Project {
  const now = new Date().toISOString();
  return {
    id: nanoid(),
    name,
    owner,
    createdAt: now,
    updatedAt: now,
    visibility: "private",
    shareMode: "edit",
    settings: { ...DEFAULT_SETTINGS },
  };
}

export const DEMO_PROJECTS: Omit<Project, "id">[] = [
  {
    name: "Engineering Org",
    owner: "you",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    visibility: "team",
    shareMode: "edit",
    settings: { ...DEFAULT_SETTINGS },
  },
  {
    name: "Marketing",
    owner: "you",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    visibility: "private",
    shareMode: "edit",
    settings: { ...DEFAULT_SETTINGS },
  },
  {
    name: "Customer Success",
    owner: "you",
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    visibility: "link",
    shareMode: "read",
    settings: { ...DEFAULT_SETTINGS },
  },
  {
    name: "Payments Team",
    owner: "you",
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    visibility: "team",
    shareMode: "edit",
    settings: { ...DEFAULT_SETTINGS },
  },
  {
    name: "Frael Squad",
    owner: "you",
    createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    visibility: "private",
    shareMode: "edit",
    settings: { ...DEFAULT_SETTINGS },
  },
];
