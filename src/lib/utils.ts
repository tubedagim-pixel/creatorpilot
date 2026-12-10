import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return value.toLocaleString();
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function formatDateTime(
  isoString: string,
  timeZone?: string
): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: timeZone || undefined,
    }).format(new Date(isoString));
  } catch {
    return new Date(isoString).toLocaleString();
  }
}

export function formatDateShort(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function isFutureDateTime(dateStr: string, timeStr: string): boolean {
  if (!dateStr || !timeStr) return false;
  const candidate = new Date(`${dateStr}T${timeStr}`);
  if (Number.isNaN(candidate.getTime())) return false;
  return candidate.getTime() > Date.now() + 60_000;
}

export const SUPPORTED_VIDEO_EXTENSIONS = [".mp4", ".mov", ".mkv", ".webm", ".avi"];
export const MAX_THUMBNAIL_BYTES = 2 * 1024 * 1024; // YouTube limit: 2MB
export const SUPPORTED_THUMBNAIL_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateVideoFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const hasSupportedExt = SUPPORTED_VIDEO_EXTENSIONS.some((ext) =>
    lower.endsWith(ext)
  );
  if (!hasSupportedExt && !file.type.startsWith("video/")) {
    return `Unsupported video format. Please select ${SUPPORTED_VIDEO_EXTENSIONS.join(", ")}.`;
  }
  return null;
}

export function validateThumbnailFile(file: File): string | null {
  if (!SUPPORTED_THUMBNAIL_TYPES.includes(file.type)) {
    return "Thumbnail must be a JPG, PNG, or WebP image.";
  }
  if (file.size > MAX_THUMBNAIL_BYTES) {
    return `Thumbnail exceeds YouTube's 2 MB limit (${formatBytes(file.size)}).`;
  }
  return null;
}

export const YOUTUBE_CATEGORIES = [
  { id: "28", name: "Science & Technology" },
  { id: "27", name: "Education" },
  { id: "24", name: "Entertainment" },
  { id: "20", name: "Gaming" },
  { id: "26", name: "Howto & Style" },
  { id: "22", name: "People & Blogs" },
  { id: "1", name: "Film & Animation" },
  { id: "10", name: "Music" },
  { id: "25", name: "News & Politics" },
] as const;

export const COMMON_TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Tokyo",
  "Australia/Sydney",
  "UTC",
] as const;
