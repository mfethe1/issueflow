"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  TrendingUp,
  FolderOpen,
} from "lucide-react";

interface DashboardStats {
  totalIssues: number;
  openIssues: number;
  inProgressIssues: number;
  resolvedIssues: number;
  overdueIssues: number;
  projectsCount: number;
  recentIssues: any[];
}

export default function DashboardPage() {
  const { org, projects } = useStore();
  const [stats, setStats] = useState<DashboardStats>({
    totalIssues: 0,
    openIssues: 0,
    inProgressIssues: 0,
    resolvedIssues: 0,
    overdueIssues: 0,
    projectsCount: 0,
    recentIssues: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const issues = await api.issues.list({ limit: "100" });
      const now = new Date();
      const overdue = issues.filter(
        (i: any) =>
          i.due_date &&
          new Date(i.due_date) < now &&
          !["resolved", "verified", "closed"].includes(i.status)
      );

      setStats({
        totalIssues: issues.length,
        openIssues: issues.filter((i: any) => i.status === "open").length,
        inProgressIssues: issues.filter((i: any) => i.status === "in_progress").length,
        resolvedIssues: issues.filter((i: any) =>
          ["resolved", "verified", "closed"].includes(i.status)
        ).length,
        overdueIssues: overdue.length,
        projectsCount: projects.length,
        recentIssues: issues.slice(0, 5),
      });
    } catch (err) {
      console.error("Failed to load stats", err);
    } finally {
      setLoading(false);
    }
  }

  const completionRate =
    stats.totalIssues > 0
      ? Math.round((stats.resolvedIssues / stats.totalIssues) * 100)
      : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          {org?.name} — {stats.projectsCount} projects, {stats.totalIssues} total issues
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open</p>
                <p className="text-2xl font-bold">{stats.openIssues}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{stats.inProgressIssues}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved</p>
                <p className="text-2xl font-bold">{stats.resolvedIssues}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-destructive">
                  {stats.overdueIssues}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Completion Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">
            Overall Completion Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Progress value={completionRate} className="flex-1" />
            <span className="text-sm font-medium w-12 text-right">
              {completionRate}%
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Recent Issues */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Issues</CardTitle>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </CardHeader>
        <CardContent>
          {stats.recentIssues.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No issues yet. Create your first one!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentIssues.map((issue: any) => (
                <div
                  key={issue.id}
                  className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <StatusBadge status={issue.status} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{issue.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {issue.project_name || "No project"} •{" "}
                      {new Date(issue.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {issue.lat && issue.lng && (
                    <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    open: "bg-orange-100 text-orange-700 border-orange-200",
    in_progress: "bg-blue-100 text-blue-700 border-blue-200",
    resolved: "bg-green-100 text-green-700 border-green-200",
    verified: "bg-emerald-100 text-emerald-700 border-emerald-200",
    closed: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <Badge variant="outline" className={variants[status] || variants.open}>
      {status.replace("_", " ")}
    </Badge>
  );
}
