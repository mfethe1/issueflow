"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, MapPin, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function IssuesPage() {
  const router = useRouter();
  const { projects } = useStore();
  const [issues, setIssues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    project_id: "",
    priority: "medium",
    category: "punch_list",
    lat: "",
    lng: "",
  });

  useEffect(() => {
    loadIssues();
  }, []);

  async function loadIssues() {
    try {
      const data = await api.issues.list({ limit: "200" });
      setIssues(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load issues");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        lat: form.lat ? parseFloat(form.lat) : undefined,
        lng: form.lng ? parseFloat(form.lng) : undefined,
      };
      await api.issues.create(payload);
      setOpen(false);
      setForm({
        title: "",
        description: "",
        project_id: "",
        priority: "medium",
        category: "punch_list",
        lat: "",
        lng: "",
      });
      toast.success("Issue created");
      loadIssues();
    } catch (err: any) {
      toast.error(err.message || "Failed to create issue");
    }
  }

  const filtered = issues.filter((i) => {
    const matchesSearch =
      !search ||
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      (i.description || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || i.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const byStatus = (status: string) =>
    filtered.filter((i) => i.status === status);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Issues</h1>
          <p className="text-muted-foreground">
            {filtered.length} of {issues.length} issues
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Issue
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create Issue</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Project</Label>
                <Select
                  value={form.project_id}
                  onValueChange={(v) =>
                    setForm({ ...form, project_id: v || "" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Priority</Label>
                  <Select
                    value={form.priority}
                    onValueChange={(v) =>
                      setForm({ ...form, priority: v || "medium" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Category</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) =>
                      setForm({ ...form, category: v || "punch_list" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="punch_list">
                        Punch List
                      </SelectItem>
                      <SelectItem value="warranty">
                        Warranty
                      </SelectItem>
                      <SelectItem value="repair">Repair</SelectItem>
                      <SelectItem value="safety">Safety</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lat">Latitude</Label>
                  <Input
                    id="lat"
                    value={form.lat}
                    onChange={(e) =>
                      setForm({ ...form, lat: e.target.value })
                    }
                    placeholder="39.7684"
                  />
                </div>
                <div>
                  <Label htmlFor="lng">Longitude</Label>
                  <Input
                    id="lng"
                    value={form.lng}
                    onChange={(e) =>
                      setForm({ ...form, lng: e.target.value })
                    }
                    placeholder="-86.1581"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Create Issue
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search issues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v || "all")}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Kanban Board */}
      <Tabs defaultValue="kanban" className="w-full">
        <TabsList>
          <TabsTrigger value="kanban">Kanban</TabsTrigger>
          <TabsTrigger value="list">List</TabsTrigger>
        </TabsList>

        <TabsContent value="kanban" className="mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { key: "open", label: "Open", color: "border-orange-200" },
              {
                key: "in_progress",
                label: "In Progress",
                color: "border-blue-200",
              },
              {
                key: "resolved",
                label: "Resolved",
                color: "border-green-200",
              },
              {
                key: "closed",
                label: "Closed",
                color: "border-gray-200",
              },
            ].map((col) => (
              <div key={col.key} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">{col.label}</h3>
                  <Badge variant="secondary">
                    {byStatus(col.key).length}
                  </Badge>
                </div>
                <div className="space-y-2">
                  {byStatus(col.key).map((issue) => (
                    <Card
                      key={issue.id}
                      className={`cursor-pointer hover:border-primary transition-colors ${col.color}`}
                      onClick={() =>
                        router.push(`/app/issues/detail?id=${issue.id}`)
                      }
                    >
                      <CardContent className="p-3 space-y-2">
                        <p className="font-medium text-sm line-clamp-2">
                          {issue.title}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="text-xs"
                          >
                            {issue.priority}
                          </Badge>
                          {issue.lat && issue.lng && (
                            <MapPin className="w-3 h-3 text-muted-foreground" />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="list" className="mt-4">
          <Card>
            <CardContent className="p-0">
              {filtered.map((issue) => (
                <div
                  key={issue.id}
                  className="flex items-center gap-4 p-4 border-b last:border-0 hover:bg-muted/50 cursor-pointer"
                  onClick={() =>
                    router.push(`/app/issues/detail?id=${issue.id}`)
                  }
                >
                  <StatusBadge status={issue.status} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{issue.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {issue.project_name || "No project"} •{" "}
                      {new Date(
                        issue.created_at
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="outline">{issue.priority}</Badge>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "bg-orange-100 text-orange-700 border-orange-200",
    in_progress: "bg-blue-100 text-blue-700 border-blue-200",
    resolved: "bg-green-100 text-green-700 border-green-200",
    verified: "bg-emerald-100 text-emerald-700 border-emerald-200",
    closed: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <Badge variant="outline" className={styles[status] || styles.open}>
      {status.replace("_", " ")}
    </Badge>
  );
}
