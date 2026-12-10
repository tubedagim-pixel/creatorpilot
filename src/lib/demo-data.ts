import type {
  ActivityLog,
  AiGeneration,
  AnalyticsDailyPoint,
  NotificationItem,
  ThumbnailAsset,
  UploadJob,
  UserProfile,
  VideoAsset,
  WorkspaceSettings,
  YouTubeChannel,
} from "./types";

function makeAvatarSvg(initials: string, bg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#11141C"/>
      </linearGradient>
    </defs>
    <rect width="128" height="128" rx="64" fill="url(#g)"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#F3F4F6" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="44">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function makeThumbnailSvg(
  title: string,
  subtitle: string,
  accent: string
): string {
  const safeTitle = title.slice(0, 28).replace(/[<>&"]/g, "");
  const safeSub = subtitle.slice(0, 34).replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#171B25"/>
        <stop offset="100%" stop-color="#090B10"/>
      </linearGradient>
      <linearGradient id="stripe" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="#E83D45"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#bg)"/>
    <circle cx="540" cy="70" r="140" fill="${accent}" fill-opacity="0.14"/>
    <rect x="36" y="42" width="120" height="6" rx="3" fill="url(#stripe)"/>
    <text x="36" y="165" fill="#F3F4F6" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="34">${safeTitle}</text>
    <text x="36" y="212" fill="#9299A8" font-family="Inter,system-ui,sans-serif" font-weight="500" font-size="20">${safeSub}</text>
    <rect x="36" y="286" width="142" height="34" rx="8" fill="#11141C" stroke="#252A36"/>
    <text x="54" y="308" fill="#F3F4F6" font-family="monospace" font-size="14">DEMO PREVIEW</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_USER_PROFILE: UserProfile = {
  id: "demo-user-01",
  email: "creator@creatorpilot.demo",
  displayName: "Alex Rivera",
  avatarInitials: "AR",
  role: "Channel Network Owner",
  createdAt: "2026-09-12T10:00:00.000Z",
};

export const DEMO_SETTINGS: WorkspaceSettings = {
  defaultVisibility: "private",
  defaultTimezone: "America/New_York",
  autoRetryFailedUploads: true,
  maxRetries: 3,
  notifyOnUploadComplete: true,
  notifyOnUploadFail: true,
  notifyOnQuotaWarning: true,
  notifyOnTokenExpiry: true,
  aiDefaultTone: "Educational",
};

export const DEMO_CHANNELS: YouTubeChannel[] = [
  {
    id: "ch-techforge",
    youtubeChannelId: "UC_DEMO_TECHFORGE_01",
    channelName: "TechForge Studio",
    channelHandle: "@techforgestudio",
    niche: "Developer Hardware & Workflows",
    thumbnailUrl: makeAvatarSvg("TF", "#E83D45"),
    accentColor: "#E83D45",
    subscriberCount: 142800,
    totalViews: 4820400,
    totalVideos: 128,
    connectionStatus: "connected",
    isDefault: true,
    defaultVisibility: "scheduled",
    lastSyncedAt: "2026-12-06T12:15:00.000Z",
    isDemo: true,
  },
  {
    id: "ch-dailyai",
    youtubeChannelId: "UC_DEMO_DAILYAI_02",
    channelName: "Daily AI Brief",
    channelHandle: "@dailyaibrief",
    niche: "AI Tools & Productivity",
    thumbnailUrl: makeAvatarSvg("DA", "#3B82F6"),
    accentColor: "#3B82F6",
    subscriberCount: 68400,
    totalViews: 1935200,
    totalVideos: 94,
    connectionStatus: "connected",
    isDefault: false,
    defaultVisibility: "public",
    lastSyncedAt: "2026-12-06T12:10:00.000Z",
    isDemo: true,
  },
  {
    id: "ch-codecraft",
    youtubeChannelId: "UC_DEMO_CODECRAFT_03",
    channelName: "CodeCraft Labs",
    channelHandle: "@codecraftlabs",
    niche: "Full-Stack Engineering Tutorials",
    thumbnailUrl: makeAvatarSvg("CC", "#10B981"),
    accentColor: "#10B981",
    subscriberCount: 39150,
    totalViews: 1120800,
    totalVideos: 67,
    connectionStatus: "connected",
    isDefault: false,
    defaultVisibility: "unlisted",
    lastSyncedAt: "2026-12-06T11:45:00.000Z",
    isDemo: true,
  },
  {
    id: "ch-shorts",
    youtubeChannelId: "UC_DEMO_SHORTS_04",
    channelName: "Creator Shorts Hub",
    channelHandle: "@creatorshortshub",
    niche: "60-Second Tech & Studio Tips",
    thumbnailUrl: makeAvatarSvg("CS", "#F59E0B"),
    accentColor: "#F59E0B",
    subscriberCount: 24900,
    totalViews: 2640000,
    totalVideos: 152,
    connectionStatus: "reconnect_required",
    isDefault: false,
    defaultVisibility: "scheduled",
    lastSyncedAt: "2026-12-03T08:30:00.000Z",
    isDemo: true,
  },
];

export const DEMO_THUMBNAILS: ThumbnailAsset[] = [
  {
    id: "thm-01",
    name: "m4-studio-benchmark-thumb.png",
    dataUrl: makeThumbnailSvg("M4 Desk Setup 2026", "48-Hour Creator Benchmark", "#E83D45"),
    fileSizeBytes: 482310,
    mimeType: "image/png",
    associatedVideoId: "vid-01",
    youtubeSynced: true,
    createdAt: "2026-12-04T14:00:00.000Z",
  },
  {
    id: "thm-02",
    name: "ai-automation-stack-thumb.png",
    dataUrl: makeThumbnailSvg("5 AI Workflows That Scale", "Zero-Tab Automation Guide", "#3B82F6"),
    fileSizeBytes: 512040,
    mimeType: "image/png",
    associatedVideoId: "vid-02",
    youtubeSynced: true,
    createdAt: "2026-12-05T09:00:00.000Z",
  },
  {
    id: "thm-03",
    name: "nextjs-supabase-rls-thumb.png",
    dataUrl: makeThumbnailSvg("Postgres RLS Explained", "Secure Multi-Tenant Apps", "#10B981"),
    fileSizeBytes: 394800,
    mimeType: "image/png",
    associatedVideoId: "vid-03",
    youtubeSynced: false,
    createdAt: "2026-12-05T16:20:00.000Z",
  },
  {
    id: "thm-04",
    name: "lighting-60s-short-thumb.png",
    dataUrl: makeThumbnailSvg("Key Light in 60 Seconds", "Studio Contrast Trick", "#F59E0B"),
    fileSizeBytes: 318200,
    mimeType: "image/png",
    associatedVideoId: "vid-04",
    youtubeSynced: false,
    createdAt: "2026-12-06T08:10:00.000Z",
  },
];

export const DEMO_VIDEOS: VideoAsset[] = [
  {
    id: "vid-01",
    title: "My 2026 Multi-Channel Desk Setup & Audio Chain",
    description:
      "A complete breakdown of the camera, mic preamp, and dual-PC capture pipeline used to run four YouTube channels efficiently.",
    tags: ["desk setup", "creator studio", "youtube workflow", "audio gear"],
    hashtags: ["#CreatorSetup", "#TechForge", "#YouTubeStudio"],
    categoryId: "28",
    thumbnailId: "thm-01",
    thumbnailUrl: DEMO_THUMBNAILS[0].dataUrl,
    originalFilename: "2026-desk-setup-master-4k.mp4",
    fileSizeBytes: 1_842_000_000,
    durationLabel: "14:28",
    storagePath: "demo/videos/2026-desk-setup-master-4k.mp4",
    createdAt: "2026-12-04T13:45:00.000Z",
  },
  {
    id: "vid-02",
    title: "5 AI Workflows That Actually Save Creators 10 Hours a Week",
    description:
      "Practical metadata, chapter outlining, and scheduling automations without sacrificing editorial quality.",
    tags: ["ai tools", "creator workflow", "productivity", "automation"],
    hashtags: ["#AIWorkflow", "#DailyAIBrief", "#CreatorTools"],
    categoryId: "28",
    thumbnailId: "thm-02",
    thumbnailUrl: DEMO_THUMBNAILS[1].dataUrl,
    originalFilename: "ai-workflows-creators-final.mp4",
    fileSizeBytes: 984_500_000,
    durationLabel: "11:04",
    storagePath: "demo/videos/ai-workflows-creators-final.mp4",
    createdAt: "2026-12-05T08:50:00.000Z",
  },
  {
    id: "vid-03",
    title: "Row Level Security in PostgreSQL: Production Patterns",
    description:
      "How to isolate user-owned channels, encrypted OAuth tokens, and upload queues cleanly using Supabase RLS policies.",
    tags: ["postgresql", "supabase", "security", "nextjs"],
    hashtags: ["#PostgreSQL", "#WebDev", "#CodeCraft"],
    categoryId: "27",
    thumbnailId: "thm-03",
    thumbnailUrl: DEMO_THUMBNAILS[2].dataUrl,
    originalFilename: "postgres-rls-patterns-1080p.mp4",
    fileSizeBytes: 742_100_000,
    durationLabel: "18:42",
    storagePath: "demo/videos/postgres-rls-patterns-1080p.mp4",
    createdAt: "2026-12-05T16:10:00.000Z",
  },
  {
    id: "vid-04",
    title: "Fix Harsh Studio Shadows With One Diffuser (60s)",
    description:
      "Quick one-light placement adjustment for crisp talking-head contrast in small rooms.",
    tags: ["youtube shorts", "lighting", "filmmaking", "studio tips"],
    hashtags: ["#Shorts", "#LightingTips", "#CreatorGear"],
    categoryId: "26",
    thumbnailId: "thm-04",
    thumbnailUrl: DEMO_THUMBNAILS[3].dataUrl,
    originalFilename: "keylight-diffuser-short.mp4",
    fileSizeBytes: 128_400_000,
    durationLabel: "0:58",
    storagePath: "demo/videos/keylight-diffuser-short.mp4",
    createdAt: "2026-12-06T08:05:00.000Z",
  },
  {
    id: "vid-05",
    title: "Building a Resumable YouTube Uploader in Next.js",
    description:
      "Walkthrough of chunked uploads, retry queues, and quota-safe status polling with the YouTube Data API v3.",
    tags: ["youtube api", "nextjs", "typescript", "resumable upload"],
    hashtags: ["#NextJS", "#YouTubeAPI", "#TypeScript"],
    categoryId: "27",
    thumbnailId: null,
    thumbnailUrl: makeThumbnailSvg("Resumable Upload Engine", "YouTube Data API v3", "#10B981"),
    originalFilename: "resumable-youtube-uploader.mp4",
    fileSizeBytes: 1_120_000_000,
    durationLabel: "21:15",
    storagePath: "demo/videos/resumable-youtube-uploader.mp4",
    createdAt: "2026-12-06T10:30:00.000Z",
  },
];

export const DEMO_UPLOAD_JOBS: UploadJob[] = [
  {
    id: "job-101",
    videoId: "vid-01",
    videoTitle: DEMO_VIDEOS[0].title,
    thumbnailUrl: DEMO_VIDEOS[0].thumbnailUrl,
    channelId: "ch-techforge",
    youtubeVideoId: "dEm0Tf01xYz",
    status: "published",
    publishingStatusLabel: "Video publicly published",
    visibility: "public",
    scheduledAt: null,
    timezone: "America/New_York",
    progress: 100,
    views: 42850,
    retryCount: 0,
    errorMessage: null,
    createdAt: "2026-12-04T14:15:00.000Z",
    updatedAt: "2026-12-04T14:28:00.000Z",
    isDemo: true,
  },
  {
    id: "job-102",
    videoId: "vid-02",
    videoTitle: DEMO_VIDEOS[1].title,
    thumbnailUrl: DEMO_VIDEOS[1].thumbnailUrl,
    channelId: "ch-dailyai",
    youtubeVideoId: "dEm0Da02aBc",
    status: "published",
    publishingStatusLabel: "Video publicly published",
    visibility: "public",
    scheduledAt: null,
    timezone: "America/New_York",
    progress: 100,
    views: 19420,
    retryCount: 0,
    errorMessage: null,
    createdAt: "2026-12-05T09:15:00.000Z",
    updatedAt: "2026-12-05T09:26:00.000Z",
    isDemo: true,
  },
  {
    id: "job-103",
    videoId: "vid-03",
    videoTitle: DEMO_VIDEOS[2].title,
    thumbnailUrl: DEMO_VIDEOS[2].thumbnailUrl,
    channelId: "ch-codecraft",
    youtubeVideoId: "dEm0Cc03qRs",
    status: "scheduled",
    publishingStatusLabel: "Video scheduled",
    visibility: "scheduled",
    scheduledAt: "2026-12-08T16:00:00.000Z",
    timezone: "America/New_York",
    progress: 100,
    views: 0,
    retryCount: 0,
    errorMessage: null,
    createdAt: "2026-12-05T16:30:00.000Z",
    updatedAt: "2026-12-05T16:38:00.000Z",
    isDemo: true,
  },
  {
    id: "job-104",
    videoId: "vid-04",
    videoTitle: DEMO_VIDEOS[3].title,
    thumbnailUrl: DEMO_VIDEOS[3].thumbnailUrl,
    channelId: "ch-shorts",
    youtubeVideoId: null,
    status: "failed",
    publishingStatusLabel: "Upload failed",
    visibility: "scheduled",
    scheduledAt: "2026-12-09T18:00:00.000Z",
    timezone: "America/New_York",
    progress: 64,
    views: 0,
    retryCount: 2,
    errorMessage:
      "OAuth refresh token expired or revoked for @creatorshortshub. Reconnect channel before retrying.",
    createdAt: "2026-12-06T08:15:00.000Z",
    updatedAt: "2026-12-06T08:19:00.000Z",
    isDemo: true,
  },
  {
    id: "job-105",
    videoId: "vid-05",
    videoTitle: DEMO_VIDEOS[4].title,
    thumbnailUrl: DEMO_VIDEOS[4].thumbnailUrl,
    channelId: "ch-codecraft",
    youtubeVideoId: "dEm0Cc05tUv",
    status: "scheduled",
    publishingStatusLabel: "Video scheduled",
    visibility: "scheduled",
    scheduledAt: "2026-12-11T15:00:00.000Z",
    timezone: "America/New_York",
    progress: 100,
    views: 0,
    retryCount: 0,
    errorMessage: null,
    createdAt: "2026-12-06T10:40:00.000Z",
    updatedAt: "2026-12-06T10:49:00.000Z",
    isDemo: true,
  },
  {
    id: "job-106",
    videoId: "vid-02",
    videoTitle: "Weekly AI Tool Roundup — Studio Edition",
    thumbnailUrl: makeThumbnailSvg("Weekly AI Tool Roundup", "Scheduled Release", "#E83D45"),
    channelId: "ch-techforge",
    youtubeVideoId: "dEm0Tf06mNp",
    status: "scheduled",
    publishingStatusLabel: "Video scheduled",
    visibility: "scheduled",
    scheduledAt: "2026-12-13T17:30:00.000Z",
    timezone: "America/Los_Angeles",
    progress: 100,
    views: 0,
    retryCount: 0,
    errorMessage: null,
    createdAt: "2026-12-06T11:05:00.000Z",
    updatedAt: "2026-12-06T11:12:00.000Z",
    isDemo: true,
  },
  {
    id: "job-107",
    videoId: "vid-01",
    videoTitle: "Dual-PC Capture Settings Export (Unlisted Review)",
    thumbnailUrl: makeThumbnailSvg("Capture Settings Review", "Unlisted Team Check", "#3B82F6"),
    channelId: "ch-dailyai",
    youtubeVideoId: "dEm0Da07kLm",
    status: "processing",
    publishingStatusLabel: "Upload completed",
    visibility: "unlisted",
    scheduledAt: null,
    timezone: "America/New_York",
    progress: 100,
    views: 12,
    retryCount: 0,
    errorMessage: null,
    createdAt: "2026-12-06T12:00:00.000Z",
    updatedAt: "2026-12-06T12:04:00.000Z",
    isDemo: true,
  },
];

export const DEMO_AI_GENERATIONS: AiGeneration[] = [
  {
    id: "ai-01",
    videoId: "vid-01",
    channelId: "ch-techforge",
    generationType: "metadata_package",
    tone: "Professional",
    inputText:
      "Overview of dual-PC capture card routing, XLR mic preamp chain, and automated YouTube upload workstation.",
    outputText:
      "Title: My 2026 Multi-Channel Desk Setup & Audio Chain\nTags: desk setup, creator studio, youtube workflow, audio gear",
    createdAt: "2026-12-04T13:30:00.000Z",
    isDemo: true,
  },
  {
    id: "ai-02",
    videoId: "vid-03",
    channelId: "ch-codecraft",
    generationType: "titles",
    tone: "Educational",
    inputText:
      "PostgreSQL Row Level Security tutorial showing user_id policies for multi-tenant SaaS apps in Supabase.",
    outputText:
      "1. Row Level Security in PostgreSQL: Production Patterns\n2. Stop Leaking Tenant Data: Supabase RLS Deep Dive\n3. Multi-Tenant Auth Done Right With Postgres Policies",
    createdAt: "2026-12-05T15:55:00.000Z",
    isDemo: true,
  },
];

export const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-01",
    title: "Channel reconnect needed (Demo)",
    message:
      "@creatorshortshub shows an expired demo token. Reconnect in Channels before scheduling uploads.",
    type: "warning",
    read: false,
    createdAt: "2026-12-06T08:20:00.000Z",
  },
  {
    id: "notif-02",
    title: "Video scheduled (Demo)",
    message:
      "Row Level Security in PostgreSQL is scheduled for Dec 8 on CodeCraft Labs.",
    type: "info",
    read: false,
    createdAt: "2026-12-05T16:38:00.000Z",
  },
  {
    id: "notif-03",
    title: "Stage 1 Demo Mode Active",
    message:
      "Connect Supabase, Google OAuth, and OpenAI keys in Settings when ready for Stage 2–6.",
    type: "info",
    read: true,
    createdAt: "2026-12-04T10:00:00.000Z",
  },
];

export const DEMO_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: "act-01",
    channelId: "ch-dailyai",
    activityType: "upload_completed",
    description: "Completed demo upload for Dual-PC Capture Settings Export",
    createdAt: "2026-12-06T12:04:00.000Z",
  },
  {
    id: "act-02",
    channelId: "ch-shorts",
    activityType: "upload_failed",
    description: "Demo upload failed for Fix Harsh Studio Shadows (reconnect required)",
    createdAt: "2026-12-06T08:19:00.000Z",
  },
  {
    id: "act-03",
    channelId: "ch-codecraft",
    activityType: "video_scheduled",
    description: "Scheduled Postgres RLS tutorial for Dec 8, 2026",
    createdAt: "2026-12-05T16:38:00.000Z",
  },
];

/**
 * Generates 90 days of deterministic demo analytics points per channel.
 * Marked explicitly as Demo Data in UI until YouTube Analytics API is connected.
 */
export function generateDemoAnalyticsSeries(
  channels: YouTubeChannel[]
): AnalyticsDailyPoint[] {
  const points: AnalyticsDailyPoint[] = [];
  const baseDate = new Date("2026-12-06T00:00:00.000Z");

  const channelSeeds: Record<string, { views: number; watchRatio: number; subRate: number; revRate: number }> = {
    "ch-techforge": { views: 18500, watchRatio: 0.085, subRate: 0.006, revRate: 0.0042 },
    "ch-dailyai": { views: 9400, watchRatio: 0.072, subRate: 0.005, revRate: 0.0036 },
    "ch-codecraft": { views: 5800, watchRatio: 0.11, subRate: 0.007, revRate: 0.0048 },
    "ch-shorts": { views: 24200, watchRatio: 0.016, subRate: 0.003, revRate: 0.0002 },
  };

  for (let dayOffset = 89; dayOffset >= 0; dayOffset--) {
    const date = new Date(baseDate);
    date.setUTCDate(baseDate.getUTCDate() - dayOffset);
    const isoDate = date.toISOString().slice(0, 10);

    channels.forEach((channel, idx) => {
      const seed = channelSeeds[channel.id] ?? {
        views: 4200,
        watchRatio: 0.06,
        subRate: 0.004,
        revRate: 0.0025,
      };
      const wave =
        Math.sin((dayOffset + idx * 5) * 0.35) * 0.22 +
        Math.cos((dayOffset + idx * 3) * 0.14) * 0.12;
      const trend = (90 - dayOffset) * 0.0025;
      const multiplier = Math.max(0.55, 1 + wave + trend);
      const views = Math.round(seed.views * multiplier);

      points.push({
        date: isoDate,
        channelId: channel.id,
        views,
        watchTimeHours: Math.round(views * seed.watchRatio),
        subscribersGained: Math.round(views * seed.subRate),
        estimatedRevenueUsd: Number((views * seed.revRate).toFixed(2)),
      });
    });
  }

  return points;
}
