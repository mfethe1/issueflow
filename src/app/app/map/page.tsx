"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

interface MapIssue {
  id: string;
  title: string;
  status: string;
  priority: string;
  lat: number;
  lng: number;
  project_name?: string;
}

export default function MapPage() {
  const router = useRouter();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [issues, setIssues] = useState<MapIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState<MapIssue | null>(null);

  useEffect(() => {
    loadIssues();
  }, []);

  useEffect(() => {
    if (!mapContainer.current || issues.length === 0 || map.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const center = issues[0]
      ? [issues[0].lng, issues[0].lat]
      : [-86.1581, 39.7684]; // Indianapolis default

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/satellite-streets-v12",
      center: center as [number, number],
      zoom: 12,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), "bottom-right");
    map.current.addControl(new mapboxgl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }), "bottom-right");

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [issues]);

  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    const markers = document.querySelectorAll(".mapboxgl-marker");
    markers.forEach((m) => m.remove());

    issues.forEach((issue) => {
      if (!issue.lat || !issue.lng) return;

      const el = document.createElement("div");
      el.className = "w-4 h-4 rounded-full border-2 border-white shadow-lg cursor-pointer";
      el.style.backgroundColor = getStatusColor(issue.status);

      const marker = new mapboxgl.Marker(el)
        .setLngLat([issue.lng, issue.lat])
        .addTo(map.current!);

      marker.getElement().addEventListener("click", () => {
        setSelectedIssue(issue);
      });
    });
  }, [issues]);

  async function loadIssues() {
    try {
      const data = await api.issues.list({ limit: "500" });
      const withCoords = data.filter((i: any) => i.lat && i.lng);
      setIssues(withCoords);
    } catch (err: any) {
      toast.error(err.message || "Failed to load issues");
    } finally {
      setLoading(false);
    }
  }

  function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      open: "#f97316",
      in_progress: "#3b82f6",
      resolved: "#22c55e",
      verified: "#10b981",
      closed: "#6b7280",
    };
    return colors[status] || colors.open;
  }

  function getStatusBadge(status: string) {
    const styles: Record<string, string> = {
      open: "bg-orange-100 text-orange-700",
      in_progress: "bg-blue-100 text-blue-700",
      resolved: "bg-green-100 text-green-700",
      verified: "bg-emerald-100 text-emerald-700",
      closed: "bg-gray-100 text-gray-700",
    };
    return (
      <Badge className={styles[status] || styles.open}>
        {status.replace("_", " ")}
      </Badge>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] -m-4 sm:-m-6 lg:-m-8 relative">
      <div ref={mapContainer} className="w-full h-full" />

      {/* Issue counter */}
      <Card className="absolute top-4 left-4 px-4 py-2 z-10">
        <p className="text-sm font-medium">
          {issues.length} issues on map
        </p>
      </Card>

      {/* Selected issue panel */}
      {selectedIssue && (
        <Card className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 z-10 p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold">{selectedIssue.title}</h3>
            <button
              onClick={() => setSelectedIssue(null)}
              className="text-muted-foreground hover:text-foreground"
            >
              ✕
            </button>
          </div>
          <div className="flex items-center gap-2 mb-3">
            {getStatusBadge(selectedIssue.status)}
            <Badge variant="outline">{selectedIssue.priority}</Badge>
          </div>
          {selectedIssue.project_name && (
            <p className="text-sm text-muted-foreground mb-3">
              {selectedIssue.project_name}
            </p>
          )}
            <Button
              size="sm"
              className="w-full"
              onClick={() => router.push(`/app/issues/detail?id=${selectedIssue.id}`)}
          >
            View Details
          </Button>
        </Card>
      )}

      {/* Legend */}
      <Card className="absolute top-4 right-4 z-10 p-3 space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Status</p>
        {[
          { label: "Open", color: "#f97316" },
          { label: "In Progress", color: "#3b82f6" },
          { label: "Resolved", color: "#22c55e" },
          { label: "Closed", color: "#6b7280" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
          </div>
        ))}
      </Card>
    </div>
  );
}
