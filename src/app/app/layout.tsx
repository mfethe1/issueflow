"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { AppSidebar } from "@/components/app-sidebar";
import { Toaster } from "@/components/ui/sonner";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { setUser, setOrg, setProjects, setMembers, logout } = useStore();

  useEffect(() => {
    const token = localStorage.getItem("if_token");
    if (!token) {
      router.push("/login");
      return;
    }

    // Load initial data
    Promise.all([
      api.orgs.me().catch(() => null),
      api.projects.list().catch(() => []),
      api.orgs.members().catch(() => []),
    ])
      .then(([org, projects, members]) => {
        if (org) setOrg(org);
        setProjects(projects || []);
        setMembers(members || []);
      })
      .catch(() => {
        logout();
        router.push("/login");
      });
  }, [router, setUser, setOrg, setProjects, setMembers, logout]);

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      <Toaster position="top-right" />
    </div>
  );
}
