"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import { COMMON_TIMEZONES, isFutureDateTime } from "@/lib/utils";
import type { UploadJob } from "@/lib/types";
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
import { DemoBadge } from "@/components/ui/demo-badge";
import { JobStatusBadge } from "@/components/ui/status-badges";

type CalendarView = "month" | "week" | "day";

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function ContentCalendarPage() {
  const {
    channels,
    uploadJobs,
    updateScheduledJob,
    cancelUploadJob,
  } = useWorkspace();

  const [view, setView] = React.useState<CalendarView>("month");
  const [cursorDate, setCursorDate] = React.useState(() => new Date("2026-12-06T12:00:00"));
  const [channelFilter, setChannelFilter] = React.useState<string>("all");

  const [selectedJob, setSelectedJob] = React.useState<UploadJob | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editDate, setEditDate] = React.useState("");
  const [editTime, setEditTime] = React.useState("16:00");
  const [editTz, setEditTz] = React.useState("America/New_York");
  const [editError, setEditError] = React.useState<string | null>(null);

  const calendarEvents = React.useMemo(() => {
    return uploadJobs
      .filter((j) => j.status !== "cancelled")
      .filter((j) => channelFilter === "all" || j.channelId === channelFilter)
      .map((j) => ({
        job: j,
        eventDate: new Date(j.scheduledAt ?? j.createdAt),
      }));
  }, [uploadJobs, channelFilter]);

  const eventsByDayKey = React.useMemo(() => {
    const map = new Map<string, UploadJob[]>();
    calendarEvents.forEach(({ job, eventDate }) => {
      const key = toDateKey(eventDate);
      const list = map.get(key) ?? [];
      list.push(job);
      map.set(key, list);
    });
    return map;
  }, [calendarEvents]);

  const openEventModal = (job: UploadJob) => {
    const dt = new Date(job.scheduledAt ?? job.createdAt);
    setSelectedJob(job);
    setEditTitle(job.videoTitle);
    setEditDate(toDateKey(dt));
    setEditTime(
      `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`
    );
    setEditTz(job.timezone);
    setEditError(null);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    if (!isFutureDateTime(editDate, editTime)) {
      setEditError("Scheduled publishing time must be in the future.");
      return;
    }
    updateScheduledJob(selectedJob.id, {
      videoTitle: editTitle.trim() || selectedJob.videoTitle,
      scheduledAt: new Date(`${editDate}T${editTime}`).toISOString(),
      timezone: editTz,
      visibility: "scheduled",
    });
    setSelectedJob(null);
  };

  const navigate = (dir: -1 | 1) => {
    const next = new Date(cursorDate);
    if (view === "month") next.setMonth(next.getMonth() + dir);
    if (view === "week") next.setDate(next.getDate() + dir * 7);
    if (view === "day") next.setDate(next.getDate() + dir);
    setCursorDate(next);
  };

  // Compute grid days for Month View
  const monthDays = React.useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const startDate = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + idx);
      return d;
    });
  }, [cursorDate]);

  // Compute 7 days for Week View
  const weekDays = React.useMemo(() => {
    const start = new Date(cursorDate);
    start.setDate(cursorDate.getDate() - cursorDate.getDay());
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      return d;
    });
  }, [cursorDate]);

  const periodLabel = React.useMemo(() => {
    if (view === "month") {
      return cursorDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    }
    if (view === "week") {
      const first = weekDays[0];
      const last = weekDays[6];
      return `${first.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${last.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
    }
    return cursorDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [cursorDate, view, weekDays]);

  const formatEventTime = (job: UploadJob) => {
    const dt = new Date(job.scheduledAt ?? job.createdAt);
    return dt.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Content Calendar</h1>
            <DemoBadge label="Demo Schedule" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Visualize upcoming and published uploads color-coded by YouTube channel.
          </p>
        </div>

        {/* View Switcher & Nav Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-card p-1">
            {(["month", "week", "day"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                  view === mode
                    ? "bg-accent text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1">
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() => navigate(-1)}
              aria-label="Previous period"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2.5 text-xs"
              onClick={() => setCursorDate(new Date("2026-12-06T12:00:00"))}
            >
              Today
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() => navigate(1)}
              aria-label="Next period"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Period Title + Channel Color Coding Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-base font-semibold">
          <CalendarIcon className="h-4 w-4 text-accent" />
          <span>{periodLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setChannelFilter("all")}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              channelFilter === "all"
                ? "border-accent bg-accent/15 text-white"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            All Channels
          </button>
          {channels.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setChannelFilter(ch.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
                channelFilter === ch.id
                  ? "border-accent bg-accent/15 text-white"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: ch.accentColor }}
              />
              {ch.channelName}
            </button>
          ))}
        </div>
      </div>

      {/* MONTH VIEW */}
      {view === "month" && (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-7 border-b border-border bg-surface/60 text-center text-[11px] font-semibold text-muted-foreground">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-2.5">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-border">
            {monthDays.map((day) => {
              const key = toDateKey(day);
              const dayEvents = eventsByDayKey.get(key) ?? [];
              const inCurrentMonth = day.getMonth() === cursorDate.getMonth();
              const isToday = key === "2026-12-06";

              return (
                <div
                  key={key}
                  className={`min-h-[112px] p-2 ${
                    inCurrentMonth ? "bg-card" : "bg-background/60 opacity-55"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                        isToday
                          ? "bg-accent text-white font-semibold"
                          : "text-muted-foreground"
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {dayEvents.slice(0, 3).map((job) => {
                      const ch = channels.find((c) => c.id === job.channelId);
                      return (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => openEventModal(job)}
                          className="flex w-full items-center gap-1.5 rounded-md border border-border bg-surface px-1.5 py-1 text-left text-[11px] hover:border-accent/60 transition-colors"
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: ch?.accentColor ?? "#E83D45" }}
                          />
                          <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                            {formatEventTime(job)}
                          </span>
                          <span className="truncate font-medium text-foreground">
                            {job.videoTitle}
                          </span>
                        </button>
                      );
                    })}
                    {dayEvents.length > 3 && (
                      <p className="px-1 text-[10px] text-muted-foreground">
                        +{dayEvents.length - 3} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* WEEK VIEW */}
      {view === "week" && (
        <div className="grid gap-3 md:grid-cols-7">
          {weekDays.map((day) => {
            const key = toDateKey(day);
            const dayEvents = eventsByDayKey.get(key) ?? [];
            const isToday = key === "2026-12-06";
            return (
              <Card key={key} className={isToday ? "border-accent/50" : undefined}>
                <CardContent className="p-3 space-y-2.5">
                  <div className="border-b border-border pb-2">
                    <p className="text-[11px] text-muted-foreground">
                      {day.toLocaleDateString("en-US", { weekday: "short" })}
                    </p>
                    <p className="text-sm font-semibold">
                      {day.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  {dayEvents.length === 0 ? (
                    <p className="py-6 text-center text-[11px] text-muted-foreground">
                      No releases
                    </p>
                  ) : (
                    dayEvents.map((job) => {
                      const ch = channels.find((c) => c.id === job.channelId);
                      return (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => openEventModal(job)}
                          className="w-full rounded-lg border border-border bg-background p-2.5 text-left space-y-1.5 hover:border-accent/60 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: ch?.accentColor ?? "#E83D45" }}
                            />
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {formatEventTime(job)}
                            </span>
                          </div>
                          <p className="text-xs font-medium line-clamp-2">
                            {job.videoTitle}
                          </p>
                          <p className="truncate text-[10px] text-muted-foreground">
                            {ch?.channelName}
                          </p>
                        </button>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* DAY VIEW */}
      {view === "day" && (
        <Card>
          <CardContent className="p-5 space-y-3">
            {(eventsByDayKey.get(toDateKey(cursorDate)) ?? []).length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium">No videos scheduled for this day</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Navigate to another date or schedule a release in Scheduler.
                </p>
              </div>
            ) : (
              (eventsByDayKey.get(toDateKey(cursorDate)) ?? []).map((job) => {
                const ch = channels.find((c) => c.id === job.channelId);
                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => openEventModal(job)}
                    className="flex w-full items-center justify-between gap-4 rounded-xl border border-border bg-background p-4 text-left hover:border-accent/60 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="h-10 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: ch?.accentColor ?? "#E83D45" }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {job.videoTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {ch?.channelName} • {formatEventTime(job)} ({job.timezone})
                        </p>
                      </div>
                    </div>
                    <JobStatusBadge status={job.status} />
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>
      )}

      {/* Clickable Calendar Event Edit Modal */}
      <Dialog
        open={Boolean(selectedJob)}
        onOpenChange={(open) => !open && setSelectedJob(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Scheduled Video</DialogTitle>
            <DialogDescription>
              Adjust release timing or cancel this scheduled calendar event.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEvent} className="mt-3 space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Video Title
              </label>
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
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
              <Select value={editTz} onValueChange={setEditTz}>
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
            {editError && <p className="text-xs text-red-400">{editError}</p>}
            <DialogFooter className="sm:justify-between">
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (selectedJob) {
                    cancelUploadJob(selectedJob.id);
                    setSelectedJob(null);
                  }
                }}
              >
                Cancel Event
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setSelectedJob(null)}
                >
                  Close
                </Button>
                <Button type="submit">Update Schedule</Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
