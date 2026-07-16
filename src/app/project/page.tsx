"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { OrgCanvas } from "@/components/canvas/org-canvas";
import { useAuthStore } from "@/stores/auth-store";
import { useProjectsStore } from "@/stores/projects-store";

function ProjectPageContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const ensureSeed = useProjectsStore((s) => s.ensureSeed);
  const getProject = useProjectsStore((s) => s.getProject);
  const projects = useProjectsStore((s) => s.projects);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    ensureSeed();
  }, [user, router, ensureSeed]);

  useEffect(() => {
    if (!user || projects.length === 0) return;
    if (!id || !getProject(id)) {
      router.replace("/projects");
    }
  }, [user, projects, id, getProject, router]);

  if (!user || !id) return null;

  return <OrgCanvas projectId={id} />;
}

export default function ProjectPage() {
  return (
    <Suspense fallback={null}>
      <ProjectPageContent />
    </Suspense>
  );
}
