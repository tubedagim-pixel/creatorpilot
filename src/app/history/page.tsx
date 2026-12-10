"use client";

import * as React from "react";
import {
  RotateCcw,
  Eye,
  Trash2,
  Search,
  AlertTriangle,
  Ban,
} from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import { formatDateTime } from "@/lib/utils";
import type { UploadJob, UploadJobStatus } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { DemoBadge } from "@/components/ui/demo-badge";
import { JobStatusBadge, VisibilityBadge } from "@/components/ui/status-badges";

const ALL_STATUSES: UploadJobStatus[] = [
  "draft",
  "queued",
  "uploading",
  "processing",
  "scheduled",
  "published",
  "failed",
  "cancelled",
];

export default function UploadHistoryPage() {
  const {
    channels,
    uploadJobs,
    retryUploadJob,
    cancelUploadJob,
    deleteUploadJob,
  } = useWorkspace();

  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [channelFilter, setChannelFilter] = React.useState<string>("all");
  const [inspectJob, setInspectJob] = React.useState<UploadJob | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  const filteredJobs = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return uploadJobs.filter((j) => {
      if (statusFilter !== "all" && j.status !== statusFilter) return false;
      if (channelFilter !== "all" && j.channelId !== channelFilter) return false;
      if (
        q &&
        !j.videoTitle.toLowerCase().includes(q) &&
        !(j.youtubeVideoId ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [uploadJobs, query, statusFilter, channelFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Upload History</h1>
            <DemoBadge label={`${uploadJobs.length} Jobs`} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor upload jobs, inspect YouTube video IDs, review errors, and retry failed jobs.
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by video title or YouTube video ID..."
              className="pl-9"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-auto sm:flex">
            <div className="sm:w-44">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {ALL_STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:w-48">
              <Select value={channelFilter} onValueChange={setChannelFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Channels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Channels</SelectItem>
                  {channels.map((ch) => (
                    <SelectItem key={ch.id} value={ch.id}>
                      {ch.channelName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Jobs Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface/60 text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5 font-medium">Video Title</th>
                <th className="px-4 py-3.5 font-medium">Destination Channel</th>
                <th className="px-4 py-3.5 font-medium">Timestamp</th>
                <th className="px-4 py-3.5 font-medium">YouTube Video ID</th>
                <th className="px-4 py-3.5 font-medium">Upload Status</th>
                <th className="px-4 py-3.5 font-medium">Publishing</th>
                <th className="px-5 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    No upload jobs match the current filters.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => {
                  const ch = channels.find((c) => c.id === job.channelId);
                  return (
                    <tr
                      key={job.id}
                      className="hover:bg-surface/30 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="min-w-[200px] max-w-[260px]">
                          <p className="truncate font-semibold text-foreground">
                            {job.videoTitle}
                          </p>
                          {job.errorMessage && (
                            <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-red-400">
                              <AlertTriangle className="h-3 w-3 shrink-0" />
                              {job.errorMessage}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: ch?.accentColor ?? "#9299A8" }}
                          />
                          {ch?.channelName ?? "Removed Channel"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-muted-foreground">
                        {formatDateTime(job.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap font-mono text-[11px]">
                        {job.youtubeVideoId ?? "—"}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <JobStatusBadge status={job.status} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <VisibilityBadge visibility={job.visibility} />
                          <span className="text-[11px] text-muted-foreground">
                            {job.publishingStatusLabel}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          {job.status === "failed" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => retryUploadJob(job.id)}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Retry
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setInspectJob(job)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Inspect
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-400 hover:bg-red-500/10"
                            onClick={() => setConfirmDeleteId(job.id)}
                            aria-label="Delete job"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Job Inspector Modal */}
      <Dialog
        open={Boolean(inspectJob)}
        onOpenChange={(open) => !open && setInspectJob(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Job Inspector</DialogTitle>
            <DialogDescription>
              Job ID: <span className="font-mono">{inspectJob?.id}</span>
            </DialogDescription>
          </DialogHeader>

          {inspectJob && (
            <div className="mt-3 space-y-4 text-xs">
              <div className="rounded-lg border border-border bg-background p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">
                    {inspectJob.videoTitle}
                  </span>
                  <JobStatusBadge status={inspectJob.status} />
                </div>
                <p className="text-muted-foreground">
                  Channel:{" "}
                  {channels.find((c) => c.id === inspectJob.channelId)?.channelName ??
                    "Unknown"}
                </p>
                <p className="text-muted-foreground">
                  YouTube Video ID:{" "}
                  <span className="font-mono text-foreground">
                    {inspectJob.youtubeVideoId ?? "Not assigned"}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  Visibility: {inspectJob.visibility} • Retries: {inspectJob.retryCount}
                </p>
                <p className="text-muted-foreground">
                  Created: {formatDateTime(inspectJob.createdAt)} • Updated:{" "}
                  {formatDateTime(inspectJob.updatedAt)}
                </p>
                {inspectJob.scheduledAt && (
                  <p className="text-muted-foreground">
                    Scheduled Release:{" "}
                    {formatDateTime(inspectJob.scheduledAt, inspectJob.timezone)} (
                    {inspectJob.timezone})
                  </p>
                )}
              </div>

              {inspectJob.errorMessage && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-300">
                  <p className="font-semibold">Error Details</p>
                  <p className="mt-1 leading-relaxed">{inspectJob.errorMessage}</p>
                </div>
              )}

              <DialogFooter>
                {inspectJob.status === "failed" && (
                  <Button
                    onClick={() => {
                      retryUploadJob(inspectJob.id);
                      setInspectJob(null);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retry Upload Job
                  </Button>
                )}
                {(inspectJob.status === "scheduled" ||
                  inspectJob.status === "uploading") && (
                  <Button
                    variant="destructive"
                    onClick={() => {
                      cancelUploadJob(inspectJob.id);
                      setInspectJob(null);
                    }}
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Cancel Job
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onClick={() => setInspectJob(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        onOpenChange={(open) => !open && setConfirmDeleteId(null)}
        title="Delete Upload History Entry?"
        description="This removes the job record from your local Upload History view."
        confirmLabel="Delete Record"
        destructive
        onConfirm={() => {
          if (confirmDeleteId) deleteUploadJob(confirmDeleteId);
        }}
      />
    </div>
  );
}
