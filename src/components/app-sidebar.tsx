"use client";

import { useRouter, usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  LayoutDashboard,
  FolderKanban,
  Map,
  ClipboardList,
  Settings,
  LogOut,
  MapPin,
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/app/dashboard" },
  { icon: FolderKanban, label: "Projects", path: "/app/projects" },
  { icon: Map, label: "Map", path: "/app/map" },
  { icon: ClipboardList, label: "Issues", path: "/app/issues" },
  { icon: Settings, label: "Settings", path: "/app/settings" },
];

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { org, logout } = useStore();

  return (
    <aside className="w-64 border-r bg-card flex flex-col h-full hidden sm:flex">
      <div className="p-4 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <MapPin className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="font-bold text-lg">IssueFlow</span>
      </div>

      <Separator />

      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.path;
          return (
            <Button
              key={item.path}
              variant={active ? "secondary" : "ghost"}
              className="w-full justify-start gap-3"
              onClick={() => router.push(item.path)}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Button>
          );
        })}
      </nav>

      <div className="p-4 border-t">
        {org && (
          <p className="text-xs text-muted-foreground mb-3 truncate">
            {org.name} — {org.plan}
          </p>
        )}
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground"
          onClick={() => {
            logout();
            router.push("/login");
          }}
        >
          <LogOut className="w-4 h-4" />
          Log out
        </Button>
      </div>
    </aside>
  );
}
