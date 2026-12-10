"use client";

import * as React from "react";
import Link from "next/link";
import {
  UploadCloud,
  FileVideo,
  X,
  ImagePlus,
  CheckCircle2,
  Sparkles,
  Trash2,
  AlertCircle,
  Ban,
  ArrowRight,
} from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import {
  COMMON_TIMEZONES,
  YOUTUBE_CATEGORIES,
  formatBytes,
  isFutureDateTime,
  validateThumbnailFile,
  validateVideoFile,
} from "@/lib/utils";
import type { VideoVisibility } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DemoBadge, IntegrationNoticeBanner } from "@/components/ui/demo-badge";
import { JobStatusBadge } from "@/components/ui/status-badges";
import { useToast } from "@/components/ui/toast";

export default function UploadPage() {
  const { toast } = useToast();
  const {
    channels,
    videos,
    thumbnails,
    uploadJobs,
    settings,
    integrations,
    draftTransfer,
    clearDraftTransfer,
    addThumbnail,
    associateThumbnailWithVideo,
    deleteThumbnail,
    createMultiChannelUpload,
    cancelUploadJob,
  } = useWorkspace();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const thumbInputRef = React.useRef<HTMLInputElement>(null);
  const managerThumbInputRef = React.useRef<HTMLInputElement>(null);

  const [dragActive, setDragActive] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<{
    name: string;
    size: number;
  } | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);

  const [selectedChannels, setSelectedChannels] = React.useState<string[]>(() => {
    const def = channels.find(
      (c) => c.isDefault && c.connectionStatus === "connected"
    );
    return def ? [def.id] : [];
  });

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [tags, setTags] = React.useState<string[]>([]);
  const [tagInput, setTagInput] = React.useState("");
  const [hashtags, setHashtags] = React.useState<string[]>([]);
  const [categoryId, setCategoryId] = React.useState("28");
  const [visibility, setVisibility] = React.useState<VideoVisibility>(
    settings.defaultVisibility
  );
  const [scheduleDate, setScheduleDate] = React.useState("");
  const [scheduleTime, setScheduleTime] = React.useState("16:00");
  const [timezone, setTimezone] = React.useState(settings.defaultTimezone);

  const [selectedThumbnailId, setSelectedThumbnailId] = React.useState<string | null>(
    null
  );
  const [formError, setFormError] = React.useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [activeBatchIds, setActiveBatchIds] = React.useState<string[]>([]);
  const [deleteThumbId, setDeleteThumbId] = React.useState<string | null>(null);

  // Import draft transferred from AI Studio
  React.useEffect(() => {
    if (!draftTransfer) return;
    if (draftTransfer.title) setTitle(draftTransfer.title);
    if (draftTransfer.description) setDescription(draftTransfer.description);
    if (draftTransfer.tags) setTags(draftTransfer.tags);
    if (draftTransfer.hashtags) setHashtags(draftTransfer.hashtags);
    if (draftTransfer.channelId) setSelectedChannels([draftTransfer.channelId]);
    clearDraftTransfer();
    toast({
      title: "AI metadata loaded",
      description: "Review and attach a video file before submitting.",
      variant: "info",
    });
  }, [draftTransfer, clearDraftTransfer, toast]);

  const activeThumbnail = thumbnails.find((t) => t.id === selectedThumbnailId) ?? null;

  const handleVideoFile = (file: File) => {
    const err = validateVideoFile(file);
    if (err) {
      setFileError(err);
      return;
    }
    setFileError(null);
    setSelectedFile({ name: file.name, size: file.size });
    if (!title.trim()) {
      const cleaned = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
      setTitle(cleaned.slice(0, 95));
    }
  };

  const handleThumbUpload = (file: File, associateVideoId?: string | null) => {
    const err = validateThumbnailFile(file);
    if (err) {
      toast({ title: "Invalid thumbnail", description: err, variant: "error" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const created = addThumbnail({
        name: file.name,
        dataUrl: reader.result,
        fileSizeBytes: file.size,
        mimeType: file.type,
        associatedVideoId: associateVideoId ?? null,
      });
      setSelectedThumbnailId(created.id);
    };
    reader.readAsDataURL(file);
  };

  const toggleChannel = (id: string) => {
    setSelectedChannels((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addTag = () => {
    const cleaned = tagInput.trim().replace(/^,|,$/g, "");
    if (!cleaned) return;
    if (!tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput("");
  };

  const validateForm = (): boolean => {
    if (!selectedFile) {
      setFormError("Please select a video file (or load a sample demo file) first.");
      return false;
    }
    if (selectedChannels.length === 0) {
      setFormError("Select at least one YouTube channel to receive this video.");
      return false;
    }
    const disconnectedSelected = selectedChannels.some((id) => {
      const ch = channels.find((c) => c.id === id);
      return ch && ch.connectionStatus !== "connected";
    });
    if (disconnectedSelected) {
      setFormError(
        "One or more selected channels are disconnected or require reconnection."
      );
      return false;
    }
    if (!title.trim()) {
      setFormError("Video title is required (up to 100 characters).");
      return false;
    }
    if (visibility === "scheduled" && !isFutureDateTime(scheduleDate, scheduleTime)) {
      setFormError("Scheduled publishing date and time must be in the future.");
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleSubmitConfirm = () => {
    if (!selectedFile) return;
    const scheduledIso =
      visibility === "scheduled"
        ? new Date(`${scheduleDate}T${scheduleTime}`).toISOString()
        : null;

    const jobs = createMultiChannelUpload({
      title: title.trim(),
      description: description.trim(),
      tags,
      hashtags,
      categoryId,
      originalFilename: selectedFile.name,
      fileSizeBytes: selectedFile.size,
      thumbnailId: activeThumbnail?.id ?? null,
      thumbnailUrl: activeThumbnail?.dataUrl ?? null,
      channelIds: selectedChannels,
      visibility,
      scheduledAt: scheduledIso,
      timezone,
    });

    setActiveBatchIds(jobs.map((j) => j.id));
    setSelectedFile(null);
    setTitle("");
    setDescription("");
    setTags([]);
    setHashtags([]);
  };

  const activeJobs = uploadJobs.filter(
    (j) => activeBatchIds.includes(j.id) || j.status === "uploading"
  );
  const totalTagChars = tags.join(", ").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Upload Videos</h1>
            <DemoBadge label="Demo Upload Queue" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload once and distribute independent jobs across one or multiple YouTube channels.
          </p>
        </div>

        <Button variant="secondary" asChild>
          <Link href="/ai-studio">
            <Sparkles className="h-4 w-4 text-accent" />
            Open AI Studio
          </Link>
        </Button>
      </div>

      {!integrations.googleOAuthConfigured && (
        <IntegrationNoticeBanner
          title="Demo Upload & Thumbnail Simulation"
          setupStage="Stage 3 YouTube Data API v3"
          description="Resumable YouTube uploads and official thumbnail uploads require Google OAuth & YouTube Data API setup in Stage 3. Submissions here create local demo upload jobs so you can test multi-channel routing and scheduling."
        />
      )}

      <Tabs defaultValue="uploader">
        <TabsList>
          <TabsTrigger value="uploader">Video Uploader</TabsTrigger>
          <TabsTrigger value="thumbnails">
            Thumbnail Manager ({thumbnails.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: VIDEO UPLOADER */}
        <TabsContent value="uploader" className="space-y-6">
          {/* Active Upload Progress Banner */}
          {activeJobs.length > 0 && (
            <Card className="border-accent/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Active Upload Queue</CardTitle>
                <CardDescription>
                  Each selected channel runs as an independent upload job with its own YouTube video ID.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {activeJobs.map((job) => {
                  const ch = channels.find((c) => c.id === job.channelId);
                  return (
                    <div
                      key={job.id}
                      className="rounded-lg border border-border bg-background p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold">
                            {job.videoTitle}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Channel: {ch?.channelName ?? "Unknown"} • ID:{" "}
                            <span className="font-mono">
                              {job.youtubeVideoId ?? "Pending"}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <JobStatusBadge status={job.status} />
                          {job.status === "uploading" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs text-red-400"
                              onClick={() => cancelUploadJob(job.id)}
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                        <div
                          className="h-full bg-accent transition-all duration-300"
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left 2 Columns: Video File + Metadata */}
            <div className="space-y-6 lg:col-span-2">
              {/* Drag-and-Drop File Picker */}
              <Card>
                <CardHeader>
                  <CardTitle>1. Select Video File</CardTitle>
                  <CardDescription>
                    Supports MP4, MOV, MKV, and WebM with resumable upload architecture in Stage 3.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*,.mp4,.mov,.mkv,.webm"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleVideoFile(f);
                    }}
                  />

                  {!selectedFile ? (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        const f = e.dataTransfer.files?.[0];
                        if (f) handleVideoFile(f);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                        dragActive
                          ? "border-accent bg-accent/10"
                          : "border-border bg-background/50 hover:border-border/80"
                      }`}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface border border-border">
                        <UploadCloud className="h-6 w-6 text-accent" />
                      </div>
                      <p className="mt-3 text-sm font-medium">
                        Drag and drop your video file here
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        or browse your computer for a local video file
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                        <Button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          Browse Video File
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => {
                            setFileError(null);
                            setSelectedFile({
                              name: "creatorpilot-demo-walkthrough-4k.mp4",
                              size: 684_200_000,
                            });
                            if (!title.trim()) {
                              setTitle("Multi-Channel YouTube Workflow Demo");
                            }
                          }}
                        >
                          Use Sample Demo File
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background p-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
                          <FileVideo className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatBytes(selectedFile.size)} • Ready for upload
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedFile(null)}
                        aria-label="Clear selected video"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {fileError && (
                    <p className="flex items-center gap-1.5 text-xs text-red-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {fileError}
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Video Metadata */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle>2. Video Details &amp; Metadata</CardTitle>
                    <CardDescription className="mt-1">
                      Review title, description, tags, category, and thumbnail before uploading.
                    </CardDescription>
                  </div>
                  <Link
                    href="/ai-studio"
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    AI Assistant
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-muted-foreground">
                        Video Title *
                      </label>
                      <span className="text-[11px] text-muted-foreground">
                        {title.length} / 100
                      </span>
                    </div>
                    <Input
                      value={title}
                      maxLength={100}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter a clear, compelling video title..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-muted-foreground">
                        Description
                      </label>
                      <span className="text-[11px] text-muted-foreground">
                        {description.length} / 5000
                      </span>
                    </div>
                    <Textarea
                      value={description}
                      maxLength={5000}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your video, chapters, links, and context..."
                      className="min-h-[130px]"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">
                        Category
                      </label>
                      <Select value={categoryId} onValueChange={setCategoryId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {YOUTUBE_CATEGORIES.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-muted-foreground">
                          Tags
                        </label>
                        <span className="text-[11px] text-muted-foreground">
                          {totalTagChars} / 500 chars
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === ",") {
                              e.preventDefault();
                              addTag();
                            }
                          }}
                          placeholder="Add tag + Enter"
                        />
                        <Button type="button" variant="secondary" onClick={addTag}>
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-xs"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() =>
                              setTags((prev) => prev.filter((t) => t !== tag))
                            }
                            aria-label={`Remove tag ${tag}`}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Thumbnail Selection */}
                  <div className="space-y-2 border-t border-border pt-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-muted-foreground">
                        Video Thumbnail (JPG, PNG, WebP • max 2 MB)
                      </label>
                      <div>
                        <input
                          ref={thumbInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleThumbUpload(f);
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => thumbInputRef.current?.click()}
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          Upload Thumbnail
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {thumbnails.slice(0, 4).map((thumb) => {
                        const selected = selectedThumbnailId === thumb.id;
                        return (
                          <button
                            key={thumb.id}
                            type="button"
                            onClick={() =>
                              setSelectedThumbnailId(selected ? null : thumb.id)
                            }
                            className={`group relative overflow-hidden rounded-lg border text-left transition-all ${
                              selected
                                ? "border-accent ring-2 ring-accent/40"
                                : "border-border hover:border-border/80"
                            }`}
                          >
                            <img
                              src={thumb.dataUrl}
                              alt={thumb.name}
                              className="aspect-video w-full object-cover"
                            />
                            <div className="p-1.5 bg-background/90">
                              <p className="truncate text-[10px] text-muted-foreground">
                                {thumb.name}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Target Channels & Visibility */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>3. Destination Channels</CardTitle>
                  <CardDescription>
                    Select one or multiple channels. Each selected channel gets its own upload job.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {channels.map((ch) => {
                    const checked = selectedChannels.includes(ch.id);
                    const usable = ch.connectionStatus === "connected";
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => toggleChannel(ch.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors ${
                          checked
                            ? "border-accent bg-accent/10"
                            : "border-border bg-background/60 hover:bg-surface"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={ch.thumbnailUrl}
                            alt={ch.channelName}
                            className="h-8 w-8 rounded-full border border-border shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold">
                              {ch.channelName}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {usable ? ch.channelHandle : "Reconnect required"}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            checked
                              ? "border-accent bg-accent text-white"
                              : "border-border bg-background"
                          }`}
                        >
                          {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                        </div>
                      </button>
                    );
                  })}

                  <p className="pt-1 text-[11px] text-muted-foreground">
                    Selected: <strong>{selectedChannels.length}</strong> channel(s) →{" "}
                    {selectedChannels.length} separate upload job(s)
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>4. Visibility &amp; Publish</CardTitle>
                  <CardDescription>
                    Choose privacy or schedule a future release date.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "private", label: "Private" },
                        { id: "unlisted", label: "Unlisted" },
                        { id: "public", label: "Public" },
                        { id: "scheduled", label: "Scheduled" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setVisibility(opt.id)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          visibility === opt.id
                            ? "border-accent bg-accent/15 text-white"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {visibility === "scheduled" && (
                    <div className="space-y-3 rounded-lg border border-border bg-background/70 p-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-muted-foreground">
                          Publish Date
                        </label>
                        <Input
                          type="date"
                          value={scheduleDate}
                          onChange={(e) => setScheduleDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-muted-foreground">
                          Publish Time
                        </label>
                        <Input
                          type="time"
                          value={scheduleTime}
                          onChange={(e) => setScheduleTime(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-muted-foreground">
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
                    </div>
                  )}

                  {formError && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                      {formError}
                    </div>
                  )}

                  <Button
                    type="button"
                    className="w-full"
                    size="lg"
                    onClick={() => {
                      if (validateForm()) setConfirmOpen(true);
                    }}
                  >
                    <UploadCloud className="h-4 w-4" />
                    Review &amp; Queue Upload
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: THUMBNAIL MANAGER */}
        <TabsContent value="thumbnails" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between space-y-0">
              <div>
                <CardTitle>Thumbnail Manager</CardTitle>
                <CardDescription className="mt-1">
                  Upload, preview, and associate custom thumbnails (JPG, PNG, WebP up to 2 MB).
                </CardDescription>
              </div>
              <div>
                <input
                  ref={managerThumbInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleThumbUpload(f);
                  }}
                />
                <Button onClick={() => managerThumbInputRef.current?.click()}>
                  <ImagePlus className="h-4 w-4" />
                  Upload New Thumbnail
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {thumbnails.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-10 text-center">
                  <p className="text-sm font-medium">No thumbnails stored yet</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Upload a 16:9 image (1280×720 recommended, under 2 MB).
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {thumbnails.map((thumb) => (
                    <div
                      key={thumb.id}
                      className="overflow-hidden rounded-xl border border-border bg-background flex flex-col"
                    >
                      <div className="relative aspect-video bg-surface">
                        <img
                          src={thumb.dataUrl}
                          alt={thumb.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute right-2 top-2">
                          <Badge variant={thumb.youtubeSynced ? "success" : "muted"}>
                            {thumb.youtubeSynced ? "Synced" : "Local Asset"}
                          </Badge>
                        </div>
                      </div>
                      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="truncate text-xs font-semibold">{thumb.name}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {formatBytes(thumb.fileSizeBytes)} • {thumb.mimeType}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-[11px] text-muted-foreground">
                            Associate with Video
                          </label>
                          <Select
                            value={thumb.associatedVideoId ?? "none"}
                            onValueChange={(val) => {
                              if (val !== "none") {
                                associateThumbnailWithVideo(thumb.id, val);
                              }
                            }}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue placeholder="Choose video..." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">Unassigned</SelectItem>
                              {videos.map((v) => (
                                <SelectItem key={v.id} value={v.id}>
                                  {v.title}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-border">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setSelectedThumbnailId(thumb.id);
                              toast({
                                title: "Thumbnail selected",
                                description: `${thumb.name} selected for your next upload.`,
                                variant: "success",
                              });
                            }}
                          >
                            Use in Uploader
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-400 hover:bg-red-500/10"
                            onClick={() => setDeleteThumbId(thumb.id)}
                            aria-label={`Delete ${thumb.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Confirm Upload Dialog */}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm Multi-Channel Upload"
        description={`Create ${selectedChannels.length} separate upload job(s) for "${title}" with visibility "${visibility}"? In Stage 1 Demo Mode, this simulates upload progress without publishing to live YouTube.`}
        confirmLabel={`Create ${selectedChannels.length} Job${selectedChannels.length > 1 ? "s" : ""}`}
        onConfirm={handleSubmitConfirm}
      />

      {/* Confirm Delete Thumbnail */}
      <ConfirmDialog
        open={Boolean(deleteThumbId)}
        onOpenChange={(open) => !open && setDeleteThumbId(null)}
        title="Delete Thumbnail Asset?"
        description="This removes the thumbnail from your CreatorPilot Thumbnail Manager."
        confirmLabel="Delete Thumbnail"
        destructive
        onConfirm={() => {
          if (deleteThumbId) deleteThumbnail(deleteThumbId);
        }}
      />
    </div>
  );
}
