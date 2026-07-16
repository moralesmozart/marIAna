"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { Edge, Node } from "@xyflow/react";
import type { CardData, ConnectionData, Project } from "@/lib/types";
import {
  createEmptyProject,
  createSampleProductOrg,
  DEMO_PROJECTS,
} from "@/lib/sample-data";

interface ProjectDocument {
  project: Project;
  nodes: Node<CardData>[];
  edges: Edge<ConnectionData>[];
}

interface ProjectsState {
  projects: ProjectDocument[];
  hydrated: boolean;
  ensureSeed: () => void;
  createProject: (name: string, owner: string) => string;
  renameProject: (id: string, name: string) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string) => ProjectDocument | undefined;
  saveCanvas: (
    id: string,
    nodes: Node<CardData>[],
    edges: Edge<ConnectionData>[],
    settings?: Project["settings"]
  ) => void;
  touchProject: (id: string) => void;
}

function seedProjects(): ProjectDocument[] {
  const sample = createSampleProductOrg();
  return DEMO_PROJECTS.map((demo, index) => {
    const project: Project = {
      ...demo,
      id: nanoid(),
    };
    if (index === 0) {
      return { project, nodes: sample.nodes, edges: sample.edges };
    }
    return { project, nodes: [], edges: [] };
  });
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: [],
      hydrated: false,
      ensureSeed: () => {
        if (get().projects.length === 0) {
          set({ projects: seedProjects(), hydrated: true });
        } else {
          set({ hydrated: true });
        }
      },
      createProject: (name, owner) => {
        const project = createEmptyProject(name, owner);
        set((state) => ({
          projects: [
            { project, nodes: [], edges: [] },
            ...state.projects,
          ],
        }));
        return project.id;
      },
      renameProject: (id, name) => {
        set((state) => ({
          projects: state.projects.map((doc) =>
            doc.project.id === id
              ? {
                  ...doc,
                  project: {
                    ...doc.project,
                    name,
                    updatedAt: new Date().toISOString(),
                  },
                }
              : doc
          ),
        }));
      },
      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((doc) => doc.project.id !== id),
        }));
      },
      getProject: (id) => get().projects.find((doc) => doc.project.id === id),
      saveCanvas: (id, nodes, edges, settings) => {
        set((state) => ({
          projects: state.projects.map((doc) =>
            doc.project.id === id
              ? {
                  project: {
                    ...doc.project,
                    updatedAt: new Date().toISOString(),
                    settings: settings ?? doc.project.settings,
                  },
                  nodes,
                  edges,
                }
              : doc
          ),
        }));
      },
      touchProject: (id) => {
        set((state) => ({
          projects: state.projects.map((doc) =>
            doc.project.id === id
              ? {
                  ...doc,
                  project: {
                    ...doc.project,
                    updatedAt: new Date().toISOString(),
                  },
                }
              : doc
          ),
        }));
      },
    }),
    {
      name: "mariana-projects",
      onRehydrateStorage: () => (state) => {
        state?.ensureSeed();
      },
    }
  )
);
