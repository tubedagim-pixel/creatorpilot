"use client";

import * as React from "react";
import { CalendarClock, Edit3, Ban, Plus, AlertCircle } from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import { COMMON_TIMEZONES, formatDateTime, isFutureDateTime } from "@/lib/utils";
import type { UploadJob, VideoVisibility } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DemoBadge, IntegrationNoticeBanner } from "@/components/ui/demo-badge";
import { JobStatusBadge, VisibilityBadge } from "@/components/ui/status-badges";

export default function SchedulerPage() {
  const {
    channels,
    videos,
    uploadJobs,
    settings,
    integrations,
    createMultiChannelUpload,
    updateScheduledJob,
    cancelUploadJob,
  } = useWorkspace();

  const [channelId, setChannelId] = React.useState(
    channels.find((c) => c.connectionStatus === "connected")?.id ?? ""
  );
  const [videoId, setVideoId] = React.useState(videos[0]?.id ?? "");
  const [dateStr, setDateStr] = React.useState("");
  const [timeStr, setTimeStr] = React.useState("16:00");
  const [timezone, setTimezone] = React.useState(settings.defaultTimezone);
  const [visibility, setVisibility] = React.useState<VideoVisibility>("scheduled");
  const [error, setError] = React.useState<string | null>(null);

  const [editingJob, setEditingJob] = React.useState<UploadJob | null>(null);
  const [editDate, setEditDate] = React.useState("");
  const [editTime, setEditTime] = React.useState("16:00");
  const [editTimezone, setEditTimezone] = React.useState(settings.defaultTimezone);
  const [editChannelId, setEditChannelId] = React.useState("");
  const [editError, setEditError] = React.useState<string | null>(null);

  const [cancelJobId, setCancelJobId] = React.useState<string | null>(null);

  const scheduledJobs = uploadJobs
    .filter((j) => j.status === "scheduled" || j.scheduledAt !== null)
    .sort(
      (a, b) =>
        new Date(a.scheduledAt ?? a.createdAt).getTime() -
        new Date(b.scheduledAt ?? b.createdAt).getTime()
    );

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const video = videos.find((v) => v.id === videoId);
    const channel = channels.find((c) => c.id === channelId);

    if (!channel) {
      setError("Select a connected YouTube channel.");
      return;
    }
    if (channel.connectionStatus !== "connected") {
      setError(`${channel.channelName} needs to be reconnected before scheduling.`);
      return;
    }
    if (!video) {
      setError("Select a video asset to schedule.");
      return;
    }
    if (!isFutureDateTime(dateStr, timeStr)) {
      setError("Scheduled publication date and time must be in the future.");
      return;
    }

    setError(null);
    const iso = new Date(`${dateStr}T${timeStr}`).toISOString();

    createMultiChannelUpload({
      title: video.title,
      description: video.description,
      tags: video.tags,
      hashtags: video.hashtags,
      categoryId: video.categoryId,
      originalFilename: video.originalFilename,
      fileSizeBytes: video.fileSizeBytes,
      thumbnailId: video.thumbnailId,
      thumbnailUrl: video.thumbnailUrl,
      channelIds: [channel.id],
      visibility,
      scheduledAt: iso,
      timezone,
    });
    setDateStr("");
  };

  const openEditModal = (job: UploadJob) => {
    setEditingJob(job);
    const dt = job.scheduledAt ? new Date(job.scheduledAt) : new Date(Date.now() + 86400_000);
    setEditDate(dt.toISOString().slice(0, 10));
    setEditTime(dt.toISOString().slice(11, 16));
    setEditTimezone(job.timezone);
    setEditChannelId(job.channelId);
    setEditError(null);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;
    if (!isFutureDateTime(editDate, editTime)) {
      setEditError("Updated publication time must be in the future.");
      return;
    }
    updateScheduledJob(editingJob.id, {
      channelId: editChannelId,
      scheduledAt: new Date(`${editDate}T${editTime}`).toISOString(),
      timezone: editTimezone,
      visibility: "scheduled",
    });
    setEditingJob(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Scheduler</h1>
            <DemoBadge label="Demo Job Queue" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Schedule future YouTube releases with timezone support and clear publishing status tracking.
          </p>
        </div>
      </div>

      {!integrations.cronSecretConfigured && (
        <IntegrationNoticeBanner
          title="Background Cron Worker Activates in Stage 5"
          setupStage="Stage 5 Persistent Automation"
          description="Production scheduling executes server-side via persistent database jobs and YouTube's publishAt API field—never relying on an open browser tab."
        />
      )}

      {/* Status Legend */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Upload completed",
            desc: "Video binary reached YouTube/storage; awaiting schedule or review.",
            badge: <Badge variant="info">Upload completed</Badge>,
          },
          {
            label: "Video scheduled",
            desc: "publishAt timestamp set on YouTube for automatic release.",
            badge: <Badge variant="warning">Video scheduled</Badge>,
          },
          {
            label: "Video publicly published",
            desc: "Live and viewable on the destination YouTube channel.",
            badge: <Badge variant="success">Video publicly published</Badge>,
          },
          {
            label: "Upload failed",
            desc: "Encountered token/quota error; inspect or retry in Upload History.",
            badge: <Badge variant="danger">Upload failed</Badge>,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-border bg-card p-3.5 space-y-1.5"
          >
            {item.badge}
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Schedule Form */}
        <Card>
          <CardHeader>
            <CardTitle>Schedule a Release</CardTitle>
            <CardDescription>
              Select channel, video, future date, time, and timezone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Channel
                </label>
                <Select value={channelId} onValueChange={setChannelId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose channel" />
                  </SelectTrigger>
                  <SelectContent>
                    {channels.map((ch) => (
                      <SelectItem key={ch.id} value={ch.id}>
                        {ch.channelName} ({ch.connectionStatus})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Video Asset
                </label>
                <Select value={videoId} onValueChange={setVideoId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose video" />
                  </SelectTrigger>
                  <SelectContent>
                    {videos.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Publish Date
                  </label>
                  <Input
                    type="date"
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Publish Time
                  </label>
                  <Input
                    type="time"
                    value={timeStr}
                    onChange={(e) => setTimeStr(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Timezone
                </label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMON_TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Target Visibility (publishAt)
                </label>
                <Select
                  value={visibility}
                  onValueChange={(v) => setVisibility(v as VideoVisibility)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled → Public (publishAt)</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="unlisted">Unlisted</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {error && (
                <p className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Add to Schedule Queue
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Scheduled Tasks List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Scheduled Publishing Queue</CardTitle>
            <CardDescription>
              Review, edit, or cancel scheduled YouTube tasks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {scheduledJobs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-10 text-center">
                <CalendarClock className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm font-medium">No scheduled videos yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Use the form on the left to queue your next release.
                </p>
              </div>
            ) : (
              scheduledJobs.map((job) => {
                const ch = channels.find((c) => c.id === job.channelId);
                return (
                  <div
                    key={job.id}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-background/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {job.thumbnailUrl && (
                        <img
                          src={job.thumbnailUrl}
                          alt={job.videoTitle}
                          className="h-12 w-20 rounded-md border border-border object-cover shrink-0"
                        />
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold">
                            {job.videoTitle}
                          </p>
                          <JobStatusBadge status={job.status} />
                          <VisibilityBadge visibility={job.visibility} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          <span
                            className="mr-1.5 inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: ch?.accentColor ?? "#E83D45" }}
                          />
                          {ch?.channelName ?? "Unknown Channel"} •{" "}
                          {job.scheduledAt
                            ? `${formatDateTime(job.scheduledAt, job.timezone)} (${job.timezone})`
                            : "No publishAt set"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          State: <strong>{job.publishingStatusLabel}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {job.status !== "cancelled" && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openEditModal(job)}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-400 hover:bg-red-500/10"
                            onClick={() => setCancelJobId(job.id)}
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Schedule Modal */}
      <Dialog
        open={Boolean(editingJob)}
        onOpenChange={(open) => !open && setEditingJob(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Scheduled Task</DialogTitle>
            <DialogDescription>
              Update channel, publishing date/time, or timezone for &ldquo;
              {editingJob?.videoTitle}&rdquo;.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveEdit} className="mt-3 space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Destination Channel
              </label>
              <Select value={editChannelId} onValueChange={setEditChannelId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {channels.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.channelName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Date
                </label>
                <Input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Time
                </label>
                <Input
                  type="time"
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Timezone
              </label>
              <Select value={editTimezone} onValueChange={setEditTimezone}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_TIMEZONES.map((tz) => (
                    <SelectItem key={tz} value={tz}>
                      {tz}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {editError && (
              <p className="text-xs text-red-400">{editError}</p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingJob(null)}
              >
                Close
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirm Cancel */}
      <ConfirmDialog
        open={Boolean(cancelJobId)}
        onOpenChange={(open) => !open && setCancelJobId(null)}
        title="Cancel Scheduled Task?"
        description="This cancels the scheduled release so the video will not be published automatically."
        confirmLabel="Cancel Task"
        destructive
        onConfirm={() => {
          if (cancelJobId) cancelUploadJob(cancelJobId);
        }}
      />
    </div>
  );
}
