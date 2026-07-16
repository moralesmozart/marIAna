"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth-store";
import { useProjectsStore } from "@/stores/projects-store";
import { formatRelativeDate } from "@/lib/utils";

export default function ProjectsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const projects = useProjectsStore((s) => s.projects);
  const ensureSeed = useProjectsStore((s) => s.ensureSeed);
  const createProject = useProjectsStore((s) => s.createProject);
  const deleteProject = useProjectsStore((s) => s.deleteProject);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    ensureSeed();
  }, [user, router, ensureSeed]);

  if (!user) return null;

  const onCreate = () => {
    if (!name.trim()) return;
    const id = createProject(name.trim(), user.name);
    setCreating(false);
    setName("");
    router.push(`/project?id=${id}`);
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
              M
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">Mariana AI</p>
              <p className="text-xs text-gray-450 text-gray-500">Projects</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{user.email}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                router.push("/login");
              }}
            >
              <LogOut className="h-4 w-4" />
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Projects</h1>
            <p className="mt-1 text-sm text-gray-500">
              Open a whiteboard or create a new org chart.
            </p>
          </div>
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" />
            New Whiteboard
          </Button>
        </div>

        {creating && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
            <Input
              autoFocus
              placeholder="Project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onCreate()}
              className="bg-white"
            />
            <Button onClick={onCreate}>Create</Button>
            <Button
              variant="ghost"
              onClick={() => {
                setCreating(false);
                setName("");
              }}
            >
              Cancel
            </Button>
          </div>
        )}

        <div className="grid gap-3">
          {projects.map(({ project }) => (
            <Link
              key={project.id}
              href={`/project?id=${project.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600">
                <Users className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-gray-900">
                  {project.name}
                </p>
                <p className="text-xs text-gray-500">
                  Updated {formatRelativeDate(project.updatedAt)} · Owner{" "}
                  {project.owner}
                </p>
              </div>
              <span className="rounded-lg bg-gray-50 px-2 py-1 text-[11px] font-medium capitalize text-gray-500">
                {project.visibility}
              </span>
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-xs text-gray-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (confirm(`Delete “${project.name}”?`)) {
                    deleteProject(project.id);
                  }
                }}
              >
                Delete
              </button>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
