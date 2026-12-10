import { Badge } from "./badge";
import type { ConnectionStatus, UploadJobStatus, VideoVisibility } from "@/lib/types";

const JOB_STATUS_CONFIG: Record<
  UploadJobStatus,
  { label: string; variant: "default" | "accent" | "success" | "warning" | "danger" | "info" | "muted" }
> = {
  draft: { label: "Draft", variant: "muted" },
  queued: { label: "Queued", variant: "info" },
  uploading: { label: "Uploading", variant: "info" },
  processing: { label: "Processing", variant: "default" },
  scheduled: { label: "Scheduled", variant: "warning" },
  published: { label: "Published", variant: "success" },
  failed: { label: "Failed", variant: "danger" },
  cancelled: { label: "Cancelled", variant: "muted" },
};

export function JobStatusBadge({ status }: { status: UploadJobStatus }) {
  const cfg = JOB_STATUS_CONFIG[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

const CONNECTION_CONFIG: Record<
  ConnectionStatus,
  { label: string; variant: "success" | "warning" | "muted" }
> = {
  connected: { label: "Connected", variant: "success" },
  reconnect_required: { label: "Reconnect Required", variant: "warning" },
  disconnected: { label: "Disconnected", variant: "muted" },
};

export function ConnectionStatusBadge({
  status,
}: {
  status: ConnectionStatus;
}) {
  const cfg = CONNECTION_CONFIG[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

const VISIBILITY_LABEL: Record<VideoVisibility, string> = {
  public: "Public",
  unlisted: "Unlisted",
  private: "Private",
  scheduled: "Scheduled",
};

export function VisibilityBadge({
  visibility,
}: {
  visibility: VideoVisibility;
}) {
  return <Badge variant="default">{VISIBILITY_LABEL[visibility]}</Badge>;
}
