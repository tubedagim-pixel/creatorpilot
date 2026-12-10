"use client";

import Link from "next/link";
import {
  Tv2,
  Video,
  Eye,
  CalendarClock,
  Activity,
  UploadCloud,
  Sparkles,
  Clock,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import {
  formatCompactNumber,
  formatDateShort,
  formatDateTime,
} from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DemoBadge, IntegrationNoticeBanner } from "@/components/ui/demo-badge";
import {
  ConnectionStatusBadge,
  JobStatusBadge,
  VisibilityBadge,
} from "@/components/ui/status-badges";

export default function DashboardPage() {
  const { channels, uploadJobs, activityLogs, integrations } = useWorkspace();

  const connectedChannelsCount = channels.filter(
    (c) => c.connectionStatus === "connected"
  ).length;
  const totalUploadedVideos = channels.reduce(
    (sum, c) => sum + c.totalVideos,
    0
  );
  const totalViews = channels.reduce((sum, c) => sum + c.totalViews, 0);
  const upcomingScheduled = uploadJobs
    .filter((j) => j.status === "scheduled" && j.scheduledAt)
    .sort(
      (a, b) =>
        new Date(a.scheduledAt ?? 0).getTime() -
        new Date(b.scheduledAt ?? 0).getTime()
    );
  const recentUploads = uploadJobs.slice(0, 6);
  const failedJobsCount = uploadJobs.filter((j) => j.status === "failed").length;

  const summaryCards = [
    {
      label: "Connected Channels",
      value: `${connectedChannelsCount} / ${channels.length}`,
      hint: "Active YouTube accounts",
      icon: Tv2,
    },
    {
      label: "Total Uploaded Videos",
      value: totalUploadedVideos.toLocaleString(),
      hint: "Across all connected channels",
      icon: Video,
    },
    {
      label: "Total Views",
      value: formatCompactNumber(totalViews),
      hint: "Cumulative channel views",
      icon: Eye,
    },
    {
      label: "Upcoming Scheduled",
      value: upcomingScheduled.length.toString(),
      hint: "Queued for scheduled publish",
      icon: CalendarClock,
    },
    {
      label: "Recent Upload Activity",
      value: `${activityLogs.length} events`,
      hint: failedJobsCount > 0 ? `${failedJobsCount} job needs attention` : "All jobs healthy",
      icon: Activity,
    },
  ];

  const getChannel = (id: string) => channels.find((c) => c.id === id);

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <DemoBadge />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Unified command center for your multi-channel YouTube network.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild>
            <Link href="/upload">
              <UploadCloud className="h-4 w-4" />
              Upload Video
            </Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/ai-studio">
              <Sparkles className="h-4 w-4" />
              Generate Metadata
            </Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/scheduler">
              <Clock className="h-4 w-4" />
              Schedule Video
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/channels">
              <Tv2 className="h-4 w-4" />
              Manage Channels
            </Link>
          </Button>
        </div>
      </div>

      {/* Honest Demo Notice Banner */}
      {(!integrations.supabaseConfigured || !integrations.googleOAuthConfigured) && (
        <IntegrationNoticeBanner
          title="Showing Demo Channel & Upload Data"
          setupStage="Stage 1 Preview"
          description="YouTube Data API and Supabase are not connected yet. Metrics and channel stats below are clearly labeled sample data so you can explore the full workflow safely."
        />
      )}

      {/* Summary Metrics */}
      <section aria-label="Summary metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    {card.label}
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface border border-border text-muted-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Channel Overview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Channel Overview</h2>
            <p className="text-xs text-muted-foreground">
              Connected YouTube channels managed from this workspace (Demo Data).
            </p>
          </div>
          <Link
            href="/channels"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            View all channels
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {channels.map((channel) => (
            <Card key={channel.id} className="hover:border-border/80 transition-colors">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={channel.thumbnailUrl}
                      alt={`${channel.channelName} avatar`}
                      className="h-11 w-11 rounded-full border border-border object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {channel.channelName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {channel.channelHandle}
                      </p>
                    </div>
                  </div>
                  <ConnectionStatusBadge status={channel.connectionStatus} />
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-background/70 p-2.5 text-center">
                  <div>
                    <p className="text-[11px] text-muted-foreground">Subs</p>
                    <p className="mt-0.5 text-xs font-semibold">
                      {channel.subscriberCount !== null
                        ? formatCompactNumber(channel.subscriberCount)
                        : "Hidden"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Views</p>
                    <p className="mt-0.5 text-xs font-semibold">
                      {formatCompactNumber(channel.totalViews)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Videos</p>
                    <p className="mt-0.5 text-xs font-semibold">
                      {channel.totalVideos}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent Uploads Table + Upcoming Scheduled Videos */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent Uploads</CardTitle>
              <CardDescription className="mt-1">
                Latest upload jobs across all connected channels (Demo Data).
              </CardDescription>
            </div>
            <Link
              href="/history"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
            >
              Full history
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-border bg-surface/50 text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Video</th>
                    <th className="px-4 py-3 font-medium">Channel</th>
                    <th className="px-4 py-3 font-medium">Upload Date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Views</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentUploads.map((job) => {
                    const ch = getChannel(job.channelId);
                    return (
                      <tr key={job.id} className="hover:bg-surface/30 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3 min-w-[200px]">
                            {job.thumbnailUrl && (
                              <img
                                src={job.thumbnailUrl}
                                alt={job.videoTitle}
                                className="h-10 w-16 rounded border border-border object-cover shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="truncate max-w-[220px] font-medium text-foreground">
                                {job.videoTitle}
                              </p>
                              <p className="text-[11px] text-muted-foreground font-mono">
                                {job.youtubeVideoId ?? "Pending ID"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: ch?.accentColor ?? "#9299A8" }}
                            />
                            {ch?.channelName ?? "Unknown"}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                          {formatDateShort(job.createdAt)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <JobStatusBadge status={job.status} />
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-right font-medium">
                          {job.views > 0 ? formatCompactNumber(job.views) : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Scheduled Videos */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Upcoming Scheduled</CardTitle>
              <CardDescription className="mt-1">
                Next queued YouTube releases.
              </CardDescription>
            </div>
            <Link
              href="/calendar"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
            >
              Calendar
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingScheduled.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center">
                <p className="text-xs text-muted-foreground">
                  No scheduled videos yet.
                </p>
                <Button size="sm" variant="secondary" className="mt-3" asChild>
                  <Link href="/scheduler">Schedule a Video</Link>
                </Button>
              </div>
            ) : (
              upcomingScheduled.slice(0, 4).map((job) => {
                const ch = getChannel(job.channelId);
                return (
                  <div
                    key={job.id}
                    className="rounded-lg border border-border bg-background/70 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground line-clamp-2">
                        {job.videoTitle}
                      </p>
                      <VisibilityBadge visibility={job.visibility} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: ch?.accentColor ?? "#E83D45" }}
                        />
                        {ch?.channelName ?? "Channel"}
                      </span>
                      <span>
                        {job.scheduledAt
                          ? formatDateTime(job.scheduledAt, job.timezone)
                          : "Unscheduled"}
                      </span>
                    </div>
                  </div>
                );
              })
            )}

            {failedJobsCount > 0 && (
              <Link
                href="/history"
                className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300 hover:bg-red-500/15 transition-colors"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  {failedJobsCount} failed upload job needs review in Upload History.
                </span>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
