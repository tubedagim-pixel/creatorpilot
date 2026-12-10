"use client";

import * as React from "react";
import {
  DEMO_ACTIVITY_LOGS,
  DEMO_AI_GENERATIONS,
  DEMO_CHANNELS,
  DEMO_NOTIFICATIONS,
  DEMO_SETTINGS,
  DEMO_THUMBNAILS,
  DEMO_UPLOAD_JOBS,
  DEMO_USER_PROFILE,
  DEMO_VIDEOS,
  generateDemoAnalyticsSeries,
  makeThumbnailSvg,
} from "@/lib/demo-data";
import type {
  ActivityLog,
  AiGeneration,
  AiGenerationType,
  AiTone,
  AnalyticsDailyPoint,
  IntegrationStatus,
  NotificationItem,
  ThumbnailAsset,
  UploadDraftTransfer,
  UploadJob,
  UploadJobStatus,
  UserProfile,
  VideoAsset,
  VideoVisibility,
  WorkspaceSettings,
  YouTubeChannel,
} from "@/lib/types";
import { useToast } from "@/components/ui/toast";

const STORAGE_KEY = "creatorpilot.stage1.workspace.v1";

interface WorkspaceState {
  profile: UserProfile;
  channels: YouTubeChannel[];
  videos: VideoAsset[];
  thumbnails: ThumbnailAsset[];
  uploadJobs: UploadJob[];
  aiGenerations: AiGeneration[];
  notifications: NotificationItem[];
  activityLogs: ActivityLog[];
  settings: WorkspaceSettings;
  activeChannelId: string | "all";
  draftTransfer: UploadDraftTransfer | null;
}

const DEFAULT_STATE: WorkspaceState = {
  profile: DEMO_USER_PROFILE,
  channels: DEMO_CHANNELS,
  videos: DEMO_VIDEOS,
  thumbnails: DEMO_THUMBNAILS,
  uploadJobs: DEMO_UPLOAD_JOBS,
  aiGenerations: DEMO_AI_GENERATIONS,
  notifications: DEMO_NOTIFICATIONS,
  activityLogs: DEMO_ACTIVITY_LOGS,
  settings: DEMO_SETTINGS,
  activeChannelId: "all",
  draftTransfer: null,
};

interface CreateMultiUploadInput {
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
  categoryId: string;
  originalFilename: string;
  fileSizeBytes: number;
  thumbnailId: string | null;
  thumbnailUrl: string | null;
  channelIds: string[];
  visibility: VideoVisibility;
  scheduledAt: string | null;
  timezone: string;
  onProgress?: (jobIds: string[], percent: number) => void;
}

interface WorkspaceContextValue extends WorkspaceState {
  hydrated: boolean;
  integrations: IntegrationStatus;
  analyticsSeries: AnalyticsDailyPoint[];
  setActiveChannelId: (id: string | "all") => void;
  // Channels
  addDemoChannel: (input: {
    channelName: string;
    channelHandle: string;
    niche: string;
    accentColor: string;
  }) => void;
  disconnectChannel: (channelId: string) => void;
  reconnectChannel: (channelId: string) => void;
  removeChannel: (channelId: string) => void;
  setDefaultChannel: (channelId: string) => void;
  // Thumbnails
  addThumbnail: (input: {
    name: string;
    dataUrl: string;
    fileSizeBytes: number;
    mimeType: string;
    associatedVideoId?: string | null;
  }) => ThumbnailAsset;
  associateThumbnailWithVideo: (thumbnailId: string, videoId: string) => void;
  deleteThumbnail: (thumbnailId: string) => void;
  // Uploads & Jobs
  createMultiChannelUpload: (input: CreateMultiUploadInput) => UploadJob[];
  cancelUploadJob: (jobId: string) => void;
  retryUploadJob: (jobId: string) => void;
  updateScheduledJob: (
    jobId: string,
    updates: {
      channelId?: string;
      scheduledAt?: string;
      timezone?: string;
      visibility?: VideoVisibility;
      videoTitle?: string;
    }
  ) => void;
  deleteUploadJob: (jobId: string) => void;
  // AI Studio
  recordAiGeneration: (input: {
    channelId: string | null;
    videoId: string | null;
    generationType: AiGenerationType;
    tone: AiTone;
    inputText: string;
    outputText: string;
  }) => AiGeneration;
  sendDraftToUpload: (draft: UploadDraftTransfer) => void;
  clearDraftTransfer: () => void;
  // Profile, Settings, Notifications
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateSettings: (updates: Partial<WorkspaceSettings>) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  resetDemoWorkspace: () => void;
}

const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [state, setState] = React.useState<WorkspaceState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = React.useState(false);
  const [integrations, setIntegrations] = React.useState<IntegrationStatus>({
    supabaseConfigured: false,
    googleOAuthConfigured: false,
    openAiConfigured: false,
    cronSecretConfigured: false,
    tokenEncryptionConfigured: false,
  });

  // Load persisted Stage 1 demo state cleanly on client mount
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          profile: parsed.profile ?? prev.profile,
          channels: parsed.channels ?? prev.channels,
          videos: parsed.videos ?? prev.videos,
          thumbnails: parsed.thumbnails ?? prev.thumbnails,
          uploadJobs: parsed.uploadJobs ?? prev.uploadJobs,
          aiGenerations: parsed.aiGenerations ?? prev.aiGenerations,
          notifications: parsed.notifications ?? prev.notifications,
          activityLogs: parsed.activityLogs ?? prev.activityLogs,
          settings: { ...prev.settings, ...(parsed.settings ?? {}) },
        }));
      }
    } catch {
      // Ignore malformed storage and fall back to default demo state
    } finally {
      setHydrated(true);
    }
  }, []);

  // Fetch server-side integration flags (never exposes secrets)
  React.useEffect(() => {
    fetch("/api/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.integrations) {
          setIntegrations(data.integrations);
        }
      })
      .catch(() => {
        // Keep default false flags if offline
      });
  }, []);

  // Persist changes to localStorage
  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors (e.g. large data URLs)
    }
  }, [state, hydrated]);

  const analyticsSeries = React.useMemo(
    () => generateDemoAnalyticsSeries(state.channels),
    [state.channels]
  );

  const appendLog = (
    prev: WorkspaceState,
    activityType: string,
    description: string,
    channelId: string | null = null
  ): ActivityLog[] => [
    {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      channelId,
      activityType,
      description,
      createdAt: new Date().toISOString(),
    },
    ...prev.activityLogs.slice(0, 29),
  ];

  const setActiveChannelId = React.useCallback((id: string | "all") => {
    setState((prev) => ({ ...prev, activeChannelId: id }));
  }, []);

  const addDemoChannel = React.useCallback(
    (input: {
      channelName: string;
      channelHandle: string;
      niche: string;
      accentColor: string;
    }) => {
      const handle = input.channelHandle.startsWith("@")
        ? input.channelHandle
        : `@${input.channelHandle}`;
      const initials = input.channelName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("") || "YT";

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="${input.accentColor}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Inter,sans-serif" font-weight="700" font-size="44">${initials}</text></svg>`;

      const newChannel: YouTubeChannel = {
        id: `ch-${Date.now()}`,
        youtubeChannelId: `UC_DEMO_${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        channelName: input.channelName.trim(),
        channelHandle: handle.trim(),
        niche: input.niche.trim() || "General Creator Channel",
        thumbnailUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
        accentColor: input.accentColor,
        subscriberCount: 0,
        totalViews: 0,
        totalVideos: 0,
        connectionStatus: "connected",
        isDefault: false,
        defaultVisibility: state.settings.defaultVisibility,
        lastSyncedAt: new Date().toISOString(),
        isDemo: true,
      };

      setState((prev) => ({
        ...prev,
        channels: [...prev.channels, newChannel],
        activityLogs: appendLog(
          prev,
          "channel_connected",
          `Added demo channel ${newChannel.channelName} (${newChannel.channelHandle})`,
          newChannel.id
        ),
      }));

      toast({
        title: "Demo channel added",
        description: `${newChannel.channelName} is ready in Demo Mode. Real Google OAuth connects in Stage 3.`,
        variant: "success",
      });
    },
    [state.settings.defaultVisibility, toast]
  );

  const disconnectChannel = React.useCallback(
    (channelId: string) => {
      setState((prev) => {
        const ch = prev.channels.find((c) => c.id === channelId);
        return {
          ...prev,
          channels: prev.channels.map((c) =>
            c.id === channelId
              ? { ...c, connectionStatus: "disconnected" }
              : c
          ),
          activityLogs: appendLog(
            prev,
            "channel_disconnected",
            `Disconnected channel ${ch?.channelName ?? channelId}`,
            channelId
          ),
        };
      });
      toast({
        title: "Channel disconnected",
        description: "Uploads to this channel are paused until reconnected.",
        variant: "warning",
      });
    },
    [toast]
  );

  const reconnectChannel = React.useCallback(
    (channelId: string) => {
      setState((prev) => {
        const ch = prev.channels.find((c) => c.id === channelId);
        return {
          ...prev,
          channels: prev.channels.map((c) =>
            c.id === channelId
              ? {
                  ...c,
                  connectionStatus: "connected",
                  lastSyncedAt: new Date().toISOString(),
                }
              : c
          ),
          activityLogs: appendLog(
            prev,
            "channel_reconnected",
            `Reconnected demo channel ${ch?.channelName ?? channelId}`,
            channelId
          ),
        };
      });
      toast({
        title: "Demo channel reconnected",
        description: "Connection status restored in Demo Mode.",
        variant: "success",
      });
    },
    [toast]
  );

  const removeChannel = React.useCallback(
    (channelId: string) => {
      setState((prev) => {
        const ch = prev.channels.find((c) => c.id === channelId);
        const remaining = prev.channels.filter((c) => c.id !== channelId);
        if (ch?.isDefault && remaining.length > 0) {
          remaining[0] = { ...remaining[0], isDefault: true };
        }
        return {
          ...prev,
          channels: remaining,
          activeChannelId:
            prev.activeChannelId === channelId ? "all" : prev.activeChannelId,
          activityLogs: appendLog(
            prev,
            "channel_removed",
            `Removed channel ${ch?.channelName ?? channelId}`,
            channelId
          ),
        };
      });
      toast({
        title: "Channel removed",
        description: "Channel removed from your CreatorPilot workspace.",
        variant: "info",
      });
    },
    [toast]
  );

  const setDefaultChannel = React.useCallback(
    (channelId: string) => {
      setState((prev) => ({
        ...prev,
        channels: prev.channels.map((c) => ({
          ...c,
          isDefault: c.id === channelId,
        })),
      }));
      toast({
        title: "Default channel updated",
        variant: "success",
      });
    },
    [toast]
  );

  const addThumbnail = React.useCallback(
    (input: {
      name: string;
      dataUrl: string;
      fileSizeBytes: number;
      mimeType: string;
      associatedVideoId?: string | null;
    }) => {
      const created: ThumbnailAsset = {
        id: `thm-${Date.now()}`,
        name: input.name,
        dataUrl: input.dataUrl,
        fileSizeBytes: input.fileSizeBytes,
        mimeType: input.mimeType,
        associatedVideoId: input.associatedVideoId ?? null,
        youtubeSynced: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        thumbnails: [created, ...prev.thumbnails],
      }));
      toast({
        title: "Thumbnail saved",
        description: `${created.name} added to Thumbnail Manager.`,
        variant: "success",
      });
      return created;
    },
    [toast]
  );

  const associateThumbnailWithVideo = React.useCallback(
    (thumbnailId: string, videoId: string) => {
      setState((prev) => {
        const thumb = prev.thumbnails.find((t) => t.id === thumbnailId);
        if (!thumb) return prev;
        return {
          ...prev,
          thumbnails: prev.thumbnails.map((t) =>
            t.id === thumbnailId ? { ...t, associatedVideoId: videoId } : t
          ),
          videos: prev.videos.map((v) =>
            v.id === videoId
              ? { ...v, thumbnailId, thumbnailUrl: thumb.dataUrl }
              : v
          ),
          uploadJobs: prev.uploadJobs.map((j) =>
            j.videoId === videoId ? { ...j, thumbnailUrl: thumb.dataUrl } : j
          ),
        };
      });
      toast({
        title: "Thumbnail updated",
        description: "Associated thumbnail with selected video.",
        variant: "success",
      });
    },
    [toast]
  );

  const deleteThumbnail = React.useCallback(
    (thumbnailId: string) => {
      setState((prev) => ({
        ...prev,
        thumbnails: prev.thumbnails.filter((t) => t.id !== thumbnailId),
      }));
      toast({
        title: "Thumbnail deleted",
        variant: "info",
      });
    },
    [toast]
  );

  const createMultiChannelUpload = React.useCallback(
    (input: CreateMultiUploadInput) => {
      const nowIso = new Date().toISOString();
      const videoId = `vid-${Date.now()}`;
      const fallbackThumb =
        input.thumbnailUrl ??
        makeThumbnailSvg(input.title, input.originalFilename, "#E83D45");

      const newVideo: VideoAsset = {
        id: videoId,
        title: input.title,
        description: input.description,
        tags: input.tags,
        hashtags: input.hashtags,
        categoryId: input.categoryId,
        thumbnailId: input.thumbnailId,
        thumbnailUrl: fallbackThumb,
        originalFilename: input.originalFilename,
        fileSizeBytes: input.fileSizeBytes,
        durationLabel: "Demo File",
        storagePath: `demo/videos/${input.originalFilename}`,
        createdAt: nowIso,
      };

      // Create one separate upload job per selected channel
      const newJobs: UploadJob[] = input.channelIds.map((channelId, index) => {
        const targetStatus: UploadJobStatus =
          input.visibility === "scheduled"
            ? "scheduled"
            : input.visibility === "public"
            ? "published"
            : "processing";

        const publishingStatusLabel =
          targetStatus === "scheduled"
            ? "Video scheduled"
            : targetStatus === "published"
            ? "Video publicly published"
            : "Upload completed";

        return {
          id: `job-${Date.now()}-${index}`,
          videoId,
          videoTitle: input.title,
          thumbnailUrl: fallbackThumb,
          channelId,
          youtubeVideoId: `dEm0_${Math.random().toString(36).slice(2, 9)}`,
          status: "uploading",
          publishingStatusLabel,
          visibility: input.visibility,
          scheduledAt: input.visibility === "scheduled" ? input.scheduledAt : null,
          timezone: input.timezone,
          progress: 15,
          views: 0,
          retryCount: 0,
          errorMessage: null,
          createdAt: nowIso,
          updatedAt: nowIso,
          isDemo: true,
        };
      });

      setState((prev) => ({
        ...prev,
        videos: [newVideo, ...prev.videos],
        uploadJobs: [...newJobs, ...prev.uploadJobs],
        activityLogs: appendLog(
          prev,
          "upload_queued",
          `Queued "${input.title}" across ${newJobs.length} channel(s) in Demo Mode`
        ),
      }));

      // Simulate staged progress in Demo Mode unless cancelled
      const jobIds = newJobs.map((j) => j.id);
      const steps = [42, 74, 100];
      steps.forEach((pct, stepIdx) => {
        setTimeout(() => {
          input.onProgress?.(jobIds, pct);
          setState((prev) => ({
            ...prev,
            uploadJobs: prev.uploadJobs.map((job) => {
              if (!jobIds.includes(job.id) || job.status === "cancelled") {
                return job;
              }
              if (pct < 100) {
                return {
                  ...job,
                  progress: pct,
                  updatedAt: new Date().toISOString(),
                };
              }
              const finalStatus: UploadJobStatus =
                job.visibility === "scheduled"
                  ? "scheduled"
                  : job.visibility === "public"
                  ? "published"
                  : "processing";
              return {
                ...job,
                status: finalStatus,
                progress: 100,
                updatedAt: new Date().toISOString(),
              };
            }),
          }));
        }, (stepIdx + 1) * 700);
      });

      toast({
        title: `Created ${newJobs.length} demo upload job${newJobs.length > 1 ? "s" : ""}`,
        description:
          "Each channel receives an independent job and YouTube video ID. Real YouTube upload activates in Stage 3.",
        variant: "success",
      });

      return newJobs;
    },
    [toast]
  );

  const cancelUploadJob = React.useCallback(
    (jobId: string) => {
      setState((prev) => {
        const job = prev.uploadJobs.find((j) => j.id === jobId);
        return {
          ...prev,
          uploadJobs: prev.uploadJobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: "cancelled",
                  publishingStatusLabel: "Cancelled",
                  updatedAt: new Date().toISOString(),
                }
              : j
          ),
          activityLogs: appendLog(
            prev,
            "upload_cancelled",
            `Cancelled job for "${job?.videoTitle ?? jobId}"`,
            job?.channelId ?? null
          ),
        };
      });
      toast({
        title: "Upload job cancelled",
        variant: "warning",
      });
    },
    [toast]
  );

  const retryUploadJob = React.useCallback(
    (jobId: string) => {
      setState((prev) => {
        const job = prev.uploadJobs.find((j) => j.id === jobId);
        if (!job) return prev;
        const ch = prev.channels.find((c) => c.id === job.channelId);
        if (ch && ch.connectionStatus !== "connected") {
          toast({
            title: "Cannot retry yet",
            description: `${ch.channelName} needs to be reconnected in Channels first.`,
            variant: "error",
          });
          return prev;
        }
        const nextStatus: UploadJobStatus =
          job.visibility === "scheduled"
            ? "scheduled"
            : job.visibility === "public"
            ? "published"
            : "processing";
        toast({
          title: "Job retried (Demo Mode)",
          description: `"${job.videoTitle}" completed in demo queue.`,
          variant: "success",
        });
        return {
          ...prev,
          uploadJobs: prev.uploadJobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: nextStatus,
                  publishingStatusLabel:
                    nextStatus === "scheduled"
                      ? "Video scheduled"
                      : nextStatus === "published"
                      ? "Video publicly published"
                      : "Upload completed",
                  youtubeVideoId:
                    j.youtubeVideoId ??
                    `dEm0_${Math.random().toString(36).slice(2, 9)}`,
                  progress: 100,
                  retryCount: j.retryCount + 1,
                  errorMessage: null,
                  updatedAt: new Date().toISOString(),
                }
              : j
          ),
          activityLogs: appendLog(
            prev,
            "upload_retried",
            `Retried job "${job.videoTitle}"`,
            job.channelId
          ),
        };
      });
    },
    [toast]
  );

  const updateScheduledJob = React.useCallback(
    (
      jobId: string,
      updates: {
        channelId?: string;
        scheduledAt?: string;
        timezone?: string;
        visibility?: VideoVisibility;
        videoTitle?: string;
      }
    ) => {
      setState((prev) => ({
        ...prev,
        uploadJobs: prev.uploadJobs.map((j) =>
          j.id === jobId
            ? {
                ...j,
                ...updates,
                status: updates.visibility === "scheduled" ? "scheduled" : j.status,
                publishingStatusLabel:
                  updates.visibility === "scheduled"
                    ? "Video scheduled"
                    : j.publishingStatusLabel,
                updatedAt: new Date().toISOString(),
              }
            : j
        ),
      }));
      toast({
        title: "Schedule updated",
        description: "Scheduled publishing details saved.",
        variant: "success",
      });
    },
    [toast]
  );

  const deleteUploadJob = React.useCallback(
    (jobId: string) => {
      setState((prev) => ({
        ...prev,
        uploadJobs: prev.uploadJobs.filter((j) => j.id !== jobId),
      }));
      toast({
        title: "Upload job removed",
        variant: "info",
      });
    },
    [toast]
  );

  const recordAiGeneration = React.useCallback(
    (input: {
      channelId: string | null;
      videoId: string | null;
      generationType: AiGenerationType;
      tone: AiTone;
      inputText: string;
      outputText: string;
    }) => {
      const entry: AiGeneration = {
        id: `ai-${Date.now()}`,
        channelId: input.channelId,
        videoId: input.videoId,
        generationType: input.generationType,
        tone: input.tone,
        inputText: input.inputText,
        outputText: input.outputText,
        createdAt: new Date().toISOString(),
        isDemo: !integrations.openAiConfigured,
      };
      setState((prev) => ({
        ...prev,
        aiGenerations: [entry, ...prev.aiGenerations.slice(0, 24)],
      }));
      return entry;
    },
    [integrations.openAiConfigured]
  );

  const sendDraftToUpload = React.useCallback(
    (draft: UploadDraftTransfer) => {
      setState((prev) => ({ ...prev, draftTransfer: draft }));
      toast({
        title: "Draft sent to Upload Videos",
        description: "Open Upload Videos to attach a file and choose target channels.",
        variant: "success",
      });
    },
    [toast]
  );

  const clearDraftTransfer = React.useCallback(() => {
    setState((prev) => ({ ...prev, draftTransfer: null }));
  }, []);

  const updateProfile = React.useCallback(
    (updates: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...updates },
      }));
      toast({
        title: "Profile saved",
        variant: "success",
      });
    },
    [toast]
  );

  const updateSettings = React.useCallback(
    (updates: Partial<WorkspaceSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      toast({
        title: "Settings updated",
        variant: "success",
      });
    },
    [toast]
  );

  const markAllNotificationsRead = React.useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const markNotificationRead = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const resetDemoWorkspace = React.useCallback(() => {
    setState(DEFAULT_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    toast({
      title: "Demo workspace reset",
      description: "Restored default sample channels, videos, and scheduled jobs.",
      variant: "info",
    });
  }, [toast]);

  const value: WorkspaceContextValue = {
    ...state,
    hydrated,
    integrations,
    analyticsSeries,
    setActiveChannelId,
    addDemoChannel,
    disconnectChannel,
    reconnectChannel,
    removeChannel,
    setDefaultChannel,
    addThumbnail,
    associateThumbnailWithVideo,
    deleteThumbnail,
    createMultiChannelUpload,
    cancelUploadJob,
    retryUploadJob,
    updateScheduledJob,
    deleteUploadJob,
    recordAiGeneration,
    sendDraftToUpload,
    clearDraftTransfer,
    updateProfile,
    updateSettings,
    markAllNotificationsRead,
    markNotificationRead,
    resetDemoWorkspace,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = React.useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return ctx;
}
