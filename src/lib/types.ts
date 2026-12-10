export type ConnectionStatus = "connected" | "reconnect_required" | "disconnected";

export type VideoVisibility = "private" | "unlisted" | "public" | "scheduled";

export type UploadJobStatus =
  | "draft"
  | "queued"
  | "uploading"
  | "processing"
  | "scheduled"
  | "published"
  | "failed"
  | "cancelled";

export type AiGenerationType =
  | "titles"
  | "description"
  | "tags"
  | "hashtags"
  | "metadata_package"
  | "content_ideas";

export type AiTone =
  | "Professional"
  | "Educational"
  | "Entertaining"
  | "Casual"
  | "Informative";

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarInitials: string;
  role: string;
  createdAt: string;
}

export interface YouTubeChannel {
  id: string;
  youtubeChannelId: string;
  channelName: string;
  channelHandle: string;
  niche: string;
  thumbnailUrl: string;
  accentColor: string;
  subscriberCount: number | null;
  totalViews: number;
  totalVideos: number;
  connectionStatus: ConnectionStatus;
  isDefault: boolean;
  defaultVisibility: VideoVisibility;
  lastSyncedAt: string;
  isDemo: boolean;
}

export interface ThumbnailAsset {
  id: string;
  name: string;
  dataUrl: string;
  fileSizeBytes: number;
  mimeType: string;
  associatedVideoId: string | null;
  youtubeSynced: boolean;
  createdAt: string;
}

export interface VideoAsset {
  id: string;
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
  categoryId: string;
  thumbnailId: string | null;
  thumbnailUrl: string | null;
  originalFilename: string;
  fileSizeBytes: number;
  durationLabel: string;
  storagePath: string;
  createdAt: string;
}

export interface UploadJob {
  id: string;
  videoId: string;
  videoTitle: string;
  thumbnailUrl: string | null;
  channelId: string;
  youtubeVideoId: string | null;
  status: UploadJobStatus;
  publishingStatusLabel: string;
  visibility: VideoVisibility;
  scheduledAt: string | null;
  timezone: string;
  progress: number;
  views: number;
  retryCount: number;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface AiGeneration {
  id: string;
  videoId: string | null;
  channelId: string | null;
  generationType: AiGenerationType;
  tone: AiTone;
  inputText: string;
  outputText: string;
  createdAt: string;
  isDemo: boolean;
}

export interface ActivityLog {
  id: string;
  channelId: string | null;
  activityType: string;
  description: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  createdAt: string;
}

export interface WorkspaceSettings {
  defaultVisibility: VideoVisibility;
  defaultTimezone: string;
  autoRetryFailedUploads: boolean;
  maxRetries: number;
  notifyOnUploadComplete: boolean;
  notifyOnUploadFail: boolean;
  notifyOnQuotaWarning: boolean;
  notifyOnTokenExpiry: boolean;
  aiDefaultTone: AiTone;
}

export interface AnalyticsDailyPoint {
  date: string;
  channelId: string;
  views: number;
  watchTimeHours: number;
  subscribersGained: number;
  estimatedRevenueUsd: number;
}

export interface IntegrationStatus {
  supabaseConfigured: boolean;
  googleOAuthConfigured: boolean;
  openAiConfigured: boolean;
  cronSecretConfigured: boolean;
  tokenEncryptionConfigured: boolean;
}

export interface UploadDraftTransfer {
  title?: string;
  description?: string;
  tags?: string[];
  hashtags?: string[];
  channelId?: string;
}
