"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Camera, Clock, FileText, ArrowRight, CheckCircle } from "lucide-react";

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("if_token");
    if (token) router.push("/app/dashboard");
  }, [router]);

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">IssueFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push("/login")}>
              Log in
            </Button>
            <Button onClick={() => router.push("/register")}>
              Start Free
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="secondary" className="mb-6">
              Built for contractors, not enterprises
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              The punch list app that{" "}
              <span className="text-primary">actually gets used</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Track field issues across all your job sites. Pin them on a map.
              Require photo proof before close. No enterprise bloat, no 6-month
              implementation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => router.push("/register")}>
                Start Free — No Credit Card
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline">
                Watch 2-Min Demo
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Free for 1 project, unlimited issues. Upgrade when you land the
              next job.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">
              Everything you need, nothing you don&apos;t
            </h2>
            <p className="text-muted-foreground text-lg">
              Stop fighting software built for skyscrapers when you&apos;re
              building houses.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <MapPin className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">Map Every Issue</h3>
                <p className="text-muted-foreground text-sm">
                  Drop pins exactly where the problem is. No more &quot;it&apos;s by
                  the northeast corner&quot; confusion.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <Camera className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">
                  Photo-Verified Closure
                </h3>
                <p className="text-muted-foreground text-sm">
                  Crew must upload a photo before marking an issue resolved. No
                  more guessing if the fix was actually done.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <Clock className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">
                  Create in 30 Seconds
                </h3>
                <p className="text-muted-foreground text-sm">
                  Snap a photo, tap the location, describe the issue. Done
                  before you finish your coffee.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <FileText className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">
                  Client-Ready Reports
                </h3>
                <p className="text-muted-foreground text-sm">
                  One-click PDF with photos, timestamps, and resolution
                  evidence. Hand it to the inspector or client.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why contractors switch to IssueFlow
          </h2>
          <div className="space-y-4">
            {[
              { label: "Setup time", us: "5 minutes", them: "6+ months" },
              { label: "Price for 10 users", us: "$49/mo", them: "$390–790/mo" },
              { label: "Photo required to close", us: "Yes", them: "No" },
              { label: "Works on any phone", us: "Yes (PWA)", them: "App store only" },
              { label: "Annual contract required", us: "No", them: "Yes" },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center gap-4 p-4 rounded-lg border bg-card"
              >
                <div className="flex-1 font-medium">{row.label}</div>
                <div className="flex items-center gap-2 text-primary font-semibold w-32">
                  <CheckCircle className="w-4 h-4" />
                  {row.us}
                </div>
                <div className="text-muted-foreground w-32 text-right">
                  {row.them}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Stop losing track of field issues
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-8">
            Join contractors who replaced WhatsApp chaos with organized,
            photo-verified issue tracking.
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => router.push("/register")}
          >
            Get Started Free
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
          <p className="text-sm text-primary-foreground/60 mt-4">
            Free forever for 1 project. No credit card required.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            <span className="font-semibold">IssueFlow</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 Protelynx, Inc. Built for contractors.{' '}
            <a href="mailto:agents@protelynx.ai?subject=IssueFlow%20demo" className="underline hover:text-foreground">
              Talk to us — agents@protelynx.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
