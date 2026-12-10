"use client";

import * as React from "react";
import {
  Plus,
  RefreshCw,
  Unplug,
  Trash2,
  Star,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import { formatCompactNumber, formatDateTime } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { ConnectionStatusBadge } from "@/components/ui/status-badges";

const CHANNEL_ACCENTS = [
  "#E83D45",
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
];

export default function ChannelsPage() {
  const {
    channels,
    integrations,
    activeChannelId,
    setActiveChannelId,
    addDemoChannel,
    disconnectChannel,
    reconnectChannel,
    removeChannel,
    setDefaultChannel,
  } = useWorkspace();

  const [connectModalOpen, setConnectModalOpen] = React.useState(false);
  const [channelName, setChannelName] = React.useState("");
  const [channelHandle, setChannelHandle] = React.useState("");
  const [niche, setNiche] = React.useState("");
  const [accentColor, setAccentColor] = React.useState(CHANNEL_ACCENTS[0]);
  const [formError, setFormError] = React.useState<string | null>(null);

  const [confirmDisconnectId, setConfirmDisconnectId] = React.useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = React.useState<string | null>(null);

  const handleAddDemo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim() || !channelHandle.trim()) {
      setFormError("Please enter both a channel name and @handle.");
      return;
    }
    setFormError(null);
    addDemoChannel({
      channelName,
      channelHandle,
      niche,
      accentColor,
    });
    setChannelName("");
    setChannelHandle("");
    setNiche("");
    setConnectModalOpen(false);
  };

  const targetDisconnect = channels.find((c) => c.id === confirmDisconnectId);
  const targetRemove = channels.find((c) => c.id === confirmRemoveId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Channels</h1>
            <DemoBadge label={`${channels.length} Demo Channels`} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Connect, switch, and manage three or more YouTube channels from one workspace.
          </p>
        </div>

        <Button onClick={() => setConnectModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Connect YouTube Channel
        </Button>
      </div>

      {!integrations.googleOAuthConfigured && (
        <IntegrationNoticeBanner
          title="Google OAuth Not Configured Yet"
          setupStage="Stage 3 Integration"
          description="Real YouTube channel authorization via Google OAuth 2.0 will activate once GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are added. You can test multi-channel workflows with demo channels right now."
        />
      )}

      {/* Channel Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground mr-1">Active workspace focus:</span>
        <button
          type="button"
          onClick={() => setActiveChannelId("all")}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            activeChannelId === "all"
              ? "border-accent bg-accent/15 text-white"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          All Channels ({channels.length})
        </button>
        {channels.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => setActiveChannelId(ch.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              activeChannelId === ch.id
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

      {/* Channels Grid */}
      {channels.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center space-y-3">
            <p className="text-sm font-medium">No YouTube channels connected yet.</p>
            <p className="text-xs text-muted-foreground">
              Connect your first channel or add a demo channel to preview multi-channel workflows.
            </p>
            <Button onClick={() => setConnectModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Connect YouTube Channel
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {channels.map((channel) => (
            <Card key={channel.id} className="overflow-hidden">
              <div
                className="h-1 w-full"
                style={{ backgroundColor: channel.accentColor }}
              />
              <CardContent className="p-5 space-y-4">
                {/* Top row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={channel.thumbnailUrl}
                      alt={channel.channelName}
                      className="h-12 w-12 rounded-full border border-border object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="truncate text-base font-semibold">
                          {channel.channelName}
                        </h2>
                        {channel.isDefault && (
                          <Badge variant="accent">Default</Badge>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {channel.channelHandle} • {channel.niche}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground/80">
                        ID: {channel.youtubeChannelId}
                      </p>
                    </div>
                  </div>
                  <ConnectionStatusBadge status={channel.connectionStatus} />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-background/60 p-3">
                  <div>
                    <p className="text-[11px] text-muted-foreground">Subscribers</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {channel.subscriberCount !== null
                        ? formatCompactNumber(channel.subscriberCount)
                        : "Unavailable"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Total Views</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {formatCompactNumber(channel.totalViews)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground">Videos</p>
                    <p className="mt-0.5 text-sm font-semibold">
                      {channel.totalVideos}
                    </p>
                  </div>
                </div>

                {/* Footer meta & actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border">
                  <span className="text-[11px] text-muted-foreground">
                    Last synced: {formatDateTime(channel.lastSyncedAt)}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {!channel.isDefault && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDefaultChannel(channel.id)}
                      >
                        <Star className="h-3.5 w-3.5" />
                        Set Default
                      </Button>
                    )}

                    {channel.connectionStatus === "connected" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setConfirmDisconnectId(channel.id)}
                      >
                        <Unplug className="h-3.5 w-3.5" />
                        Disconnect
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => reconnectChannel(channel.id)}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Reconnect
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      onClick={() => setConfirmRemoveId(channel.id)}
                      aria-label={`Remove ${channel.channelName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Connect Channel Dialog */}
      <Dialog open={connectModalOpen} onOpenChange={setConnectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect a YouTube Channel</DialogTitle>
            <DialogDescription>
              CreatorPilot uses official Google OAuth 2.0 to authorize each YouTube channel securely.
            </DialogDescription>
          </DialogHeader>

          {/* Real Google OAuth Status Box */}
          <div className="mt-3 rounded-lg border border-border bg-background p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold">
                <ShieldCheck className="h-4 w-4 text-accent" />
                Official Google OAuth 2.0
              </span>
              <Badge variant={integrations.googleOAuthConfigured ? "success" : "warning"}>
                {integrations.googleOAuthConfigured ? "Configured" : "Awaiting Stage 3 Setup"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {integrations.googleOAuthConfigured
                ? "Google OAuth environment variables are present. OAuth callback handlers will be enabled in Stage 3."
                : "To authorize real YouTube channels, add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local during Stage 3."}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={!integrations.googleOAuthConfigured}
              className="w-full"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Authorize with Google (Available in Stage 3)
            </Button>
          </div>

          {/* Demo Channel Form */}
          <form onSubmit={handleAddDemo} className="mt-4 space-y-3 border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">
                Add Demo Channel for Stage 1 Testing
              </p>
              <DemoBadge label="Local Demo" />
            </div>

            {formError && (
              <p className="rounded-md bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-300">
                {formError}
              </p>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Channel Name
              </label>
              <Input
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="e.g., PixelCraft Studio"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Channel Handle
              </label>
              <Input
                value={channelHandle}
                onChange={(e) => setChannelHandle(e.target.value)}
                placeholder="e.g., @pixelcraftstudio"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Channel Niche
              </label>
              <Input
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g., Motion Design & Video Editing"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Calendar Color Tag
              </label>
              <div className="flex items-center gap-2">
                {CHANNEL_ACCENTS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAccentColor(color)}
                    aria-label={`Select color ${color}`}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform ${
                      accentColor === color
                        ? "border-white scale-110"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                  >
                    {accentColor === color && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConnectModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add Demo Channel</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Disconnect Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmDisconnectId)}
        onOpenChange={(open) => !open && setConfirmDisconnectId(null)}
        title="Disconnect YouTube Channel?"
        description={`Disconnecting ${targetDisconnect?.channelName ?? "this channel"} will pause queued uploads until you reconnect it.`}
        confirmLabel="Disconnect Channel"
        destructive
        onConfirm={() => {
          if (confirmDisconnectId) disconnectChannel(confirmDisconnectId);
        }}
      />

      {/* Remove Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmRemoveId)}
        onOpenChange={(open) => !open && setConfirmRemoveId(null)}
        title="Remove Channel from Workspace?"
        description={`Are you sure you want to remove ${targetRemove?.channelName ?? "this channel"}? Existing upload history entries remain archived.`}
        confirmLabel="Remove Channel"
        destructive
        onConfirm={() => {
          if (confirmRemoveId) removeChannel(confirmRemoveId);
        }}
      />
    </div>
  );
}
