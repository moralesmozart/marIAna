"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/lib/types";

interface AuthState {
  user: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

function getExpectedCredentials() {
  const username = process.env.NEXT_PUBLIC_AUTH_USERNAME?.trim().toLowerCase();
  const password = process.env.NEXT_PUBLIC_AUTH_PASSWORD;
  return { username, password };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (username, password) => {
        const expected = getExpectedCredentials();
        if (!expected.username || !expected.password) {
          console.error(
            "Auth is not configured. Set NEXT_PUBLIC_AUTH_USERNAME and NEXT_PUBLIC_AUTH_PASSWORD."
          );
          return false;
        }
        if (
          username.trim().toLowerCase() !== expected.username ||
          password !== expected.password
        ) {
          return false;
        }
        set({
          user: {
            id: "local-user",
            email: `${expected.username}@mariana.ai`,
            name: expected.username.charAt(0).toUpperCase() + expected.username.slice(1),
          },
        });
        return true;
      },
      logout: () => set({ user: null }),
    }),
    { name: "mariana-auth" }
  )
);
