"use client";

import { Suspense } from "react";
import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Camera,
  MessageSquare,
  Clock,
  User,
  MapPin,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

export default function IssueDetailPageWrapper() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    }>
      <IssueDetailPage />
    </Suspense>
  );
}

function IssueDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const issueId = searchParams.get("id");

  const [issue, setIssue] = useState<any>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!issueId) {
      router.push("/app/issues");
      return;
    }
    loadAll();
  }, [issueId]);

  async function loadAll() {
    if (!issueId) return;
    try {
      const [issueData, photosData, commentsData, historyData] =
        await Promise.all([
          api.issues.get(issueId),
          api.issues.photos(issueId),
          api.issues.comments(issueId),
          api.issues.history(issueId),
        ]);
      setIssue(issueData);
      setPhotos(photosData);
      setComments(commentsData);
      setHistory(historyData);
    } catch (err: any) {
      toast.error(err.message || "Failed to load issue");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(newStatus: string) {
    if (!issueId) return;
    try {
      await api.issues.changeStatus(issueId, newStatus);
      toast.success(`Status changed to ${newStatus}`);
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Failed to change status");
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !issueId) return;
    try {
      await api.issues.addComment(issueId, newComment);
      setNewComment("");
      toast.success("Comment added");
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Failed to add comment");
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !issueId) return;
    setUploading(true);
    try {
      await api.issues.uploadPhoto(issueId, file);
      toast.success("Photo uploaded");
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Failed to upload photo");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Issue not found</p>
        <Button variant="outline" onClick={() => router.push("/app/issues")}>
          Back to Issues
        </Button>
      </div>
    );
  }

  const nextStatuses: Record<string, string[]> = {
    open: ["in_progress", "cancelled"],
    in_progress: ["resolved", "cancelled"],
    resolved: ["verified", "cancelled"],
    verified: ["closed", "cancelled"],
    closed: [],
    cancelled: ["open"],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/app/issues")}
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl font-bold">{issue.title}</h1>
              <StatusBadge status={issue.status} />
            </div>
            {issue.description && (
              <p className="text-muted-foreground mt-2">{issue.description}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {new Date(issue.created_at).toLocaleDateString()}
              </span>
              {issue.lat && issue.lng && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {issue.lat.toFixed(4)}, {issue.lng.toFixed(4)}
                </span>
              )}
              {issue.assigned_to && (
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  Assigned
                </span>
              )}
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Camera className="w-5 h-5" />
                Photos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {photos.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No photos yet. Upload one to document the issue.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {photos.map((photo: any) => (
                    <div
                      key={photo.id}
                      className="aspect-square rounded-lg overflow-hidden bg-muted"
                    >
                      <img
                        src={photo.thumbnail_url || photo.url}
                        alt={photo.caption || "Issue photo"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
                <Button
                  variant="outline"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {uploading ? "Uploading..." : "Add Photo"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Comments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-4">
                {comments.map((comment: any) => (
                  <div key={comment.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">
                          {comment.user_name || "User"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(comment.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm mt-1">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddComment} className="flex gap-2">
                <Input
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <Button type="submit" size="sm">
                  Post
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="w-full lg:w-72 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Change Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {nextStatuses[issue.status]?.map((status: string) => (
                <Button
                  key={status}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => handleStatusChange(status)}
                >
                  → {status.replace("_", " ")}
                </Button>
              )) || (
                <p className="text-sm text-muted-foreground">
                  No further actions available
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {history.map((h: any) => (
                  <div key={h.id} className="text-sm">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={h.to_status} />
                      <span className="text-xs text-muted-foreground">
                        {new Date(h.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {h.note && (
                      <p className="text-muted-foreground text-xs mt-1">
                        {h.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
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
    cancelled: "bg-red-100 text-red-700 border-red-200",
  };

  return (
    <Badge variant="outline" className={styles[status] || styles.open}>
      {status.replace("_", " ")}
    </Badge>
  );
}
