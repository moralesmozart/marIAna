"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

export default function HomePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    router.replace(user ? "/projects" : "/login");
  }, [user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f5f7]">
      <div className="h-8 w-8 animate-pulse rounded-xl bg-blue-600" />
    </div>
  );
}
