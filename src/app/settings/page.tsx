"use client";

import * as React from "react";
import {
  User,
  KeyRound,
  Sliders,
  Bell,
  Shield,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import { COMMON_TIMEZONES } from "@/lib/utils";
import type { AiTone, VideoVisibility } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function SettingsPage() {
  const {
    profile,
    channels,
    settings,
    integrations,
    updateProfile,
    updateSettings,
    resetDemoWorkspace,
  } = useWorkspace();

  const [displayName, setDisplayName] = React.useState(profile.displayName);
  const [email, setEmail] = React.useState(profile.email);
  const [resetConfirmOpen, setResetConfirmOpen] = React.useState(false);

  React.useEffect(() => {
    setDisplayName(profile.displayName);
    setEmail(profile.email);
  }, [profile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const initials =
      displayName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("") || "CP";
    updateProfile({
      displayName: displayName.trim() || profile.displayName,
      email: email.trim() || profile.email,
      avatarInitials: initials,
    });
  };

  const integrationRows = [
    {
      name: "Supabase PostgreSQL & Storage",
      stage: "Stage 2",
      configured: integrations.supabaseConfigured,
      envVars: [
        "NEXT_PUBLIC_SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY",
        "SUPABASE_SERVICE_ROLE_KEY",
      ],
      purpose: "User auth, normalized tables, RLS policies, and thumbnail/video asset storage.",
    },
    {
      name: "Google OAuth & YouTube Data API v3",
      stage: "Stage 3 & 6",
      configured: integrations.googleOAuthConfigured,
      envVars: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REDIRECT_URI"],
      purpose: "Multi-channel authorization, video uploads, thumbnails, and YouTube Analytics.",
    },
    {
      name: "OpenAI API",
      stage: "Stage 4",
      configured: integrations.openAiConfigured,
      envVars: ["OPENAI_API_KEY", "OPENAI_MODEL"],
      purpose: "Server-side AI Studio title, description, tag, hashtag, and idea generation.",
    },
    {
      name: "Background Scheduler & Token Encryption",
      stage: "Stage 3 & 5",
      configured:
        integrations.cronSecretConfigured && integrations.tokenEncryptionConfigured,
      envVars: ["TOKEN_ENCRYPTION_KEY", "CRON_SECRET"],
      purpose: "Encrypted OAuth refresh tokens and tab-independent scheduled upload jobs.",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage profile, connected integrations, upload defaults, notifications, and workspace security.
        </p>
      </div>

      <Tabs defaultValue="integrations">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="integrations">
            <KeyRound className="h-3.5 w-3.5" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="profile">
            <User className="h-3.5 w-3.5" />
            Profile &amp; Accounts
          </TabsTrigger>
          <TabsTrigger value="defaults">
            <Sliders className="h-3.5 w-3.5" />
            Upload &amp; Timezone
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-3.5 w-3.5" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-3.5 w-3.5" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Integrations */}
        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>External Integration Readiness</CardTitle>
              <CardDescription>
                Live server-side check of `.env.local` configuration. Secret values are never sent to the browser.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {integrationRows.map((row) => (
                <div
                  key={row.name}
                  className="rounded-xl border border-border bg-background/70 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {row.configured ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-300" />
                      )}
                      <span className="text-sm font-semibold">{row.name}</span>
                      <Badge variant="muted">{row.stage}</Badge>
                    </div>
                    <Badge variant={row.configured ? "success" : "warning"}>
                      {row.configured ? "Configured" : "Not Configured"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{row.purpose}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {row.envVars.map((env) => (
                      <code
                        key={env}
                        className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-foreground"
                      >
                        {env}
                      </code>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Profile & Connected Accounts */}
        <TabsContent value="profile" className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>User Profile</CardTitle>
              <CardDescription>
                Update your CreatorPilot display name and email.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Display Name
                  </label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Button type="submit">Save Profile</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Connected Accounts ({channels.length})</CardTitle>
              <CardDescription>
                YouTube channels linked to this workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {channels.map((ch) => (
                <div
                  key={ch.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-background/70 p-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={ch.thumbnailUrl}
                      alt={ch.channelName}
                      className="h-8 w-8 rounded-full border border-border"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">
                        {ch.channelName}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {ch.channelHandle}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      ch.connectionStatus === "connected" ? "success" : "warning"
                    }
                  >
                    {ch.connectionStatus}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Upload & Timezone Defaults */}
        <TabsContent value="defaults">
          <Card>
            <CardHeader>
              <CardTitle>Upload &amp; Scheduling Defaults</CardTitle>
              <CardDescription>
                Pre-fill new upload forms and AI Studio generations with sensible defaults.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 max-w-xl">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Default Upload Visibility
                </label>
                <Select
                  value={settings.defaultVisibility}
                  onValueChange={(v) =>
                    updateSettings({ defaultVisibility: v as VideoVisibility })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">Private (Safest default)</SelectItem>
                    <SelectItem value="unlisted">Unlisted</SelectItem>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Default Timezone
                </label>
                <Select
                  value={settings.defaultTimezone}
                  onValueChange={(v) => updateSettings({ defaultTimezone: v })}
                >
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
                  AI Studio Default Tone
                </label>
                <Select
                  value={settings.aiDefaultTone}
                  onValueChange={(v) =>
                    updateSettings({ aiDefaultTone: v as AiTone })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Educational">Educational</SelectItem>
                    <SelectItem value="Entertaining">Entertaining</SelectItem>
                    <SelectItem value="Casual">Casual</SelectItem>
                    <SelectItem value="Informative">Informative</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-background/70 p-3.5">
                <div>
                  <p className="text-xs font-semibold">
                    Auto-retry failed background uploads
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Automatically retry transient YouTube API failures up to{" "}
                    {settings.maxRetries} times.
                  </p>
                </div>
                <Switch
                  checked={settings.autoRetryFailedUploads}
                  onCheckedChange={(checked) =>
                    updateSettings({ autoRetryFailedUploads: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose which workspace events trigger alerts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-w-xl">
              {[
                {
                  key: "notifyOnUploadComplete" as const,
                  title: "Upload completed",
                  desc: "Notify when a video finishes uploading and processing on YouTube.",
                },
                {
                  key: "notifyOnUploadFail" as const,
                  title: "Upload failed",
                  desc: "Alert immediately if an upload job fails or hits a quota error.",
                },
                {
                  key: "notifyOnQuotaWarning" as const,
                  title: "API quota warnings",
                  desc: "Warn before reaching daily YouTube Data API v3 upload limits.",
                },
                {
                  key: "notifyOnTokenExpiry" as const,
                  title: "Channel token expiration",
                  desc: "Alert when a connected YouTube channel requires OAuth reconnection.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-lg border border-border bg-background/70 p-3.5"
                >
                  <div className="pr-4">
                    <p className="text-xs font-semibold">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                  <Switch
                    checked={settings[item.key]}
                    onCheckedChange={(checked) =>
                      updateSettings({ [item.key]: checked })
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security &amp; Demo Data Controls</CardTitle>
              <CardDescription>
                CreatorPilot isolates OAuth tokens, OpenAI keys, and service role credentials strictly on the server.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-xl">
              <div className="rounded-lg border border-border bg-background/70 p-4 space-y-2 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">
                  Security Architecture Guarantees
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>
                    Google client secrets, OpenAI keys, and Supabase service role keys are never exposed to client bundles.
                  </li>
                  <li>
                    OAuth access and refresh tokens will be encrypted server-side before database storage (Stage 2–3).
                  </li>
                  <li>
                    Videos are never published without explicit user confirmation.
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-background/70 p-4">
                <div>
                  <p className="text-xs font-semibold">Reset Stage 1 Demo Data</p>
                  <p className="text-[11px] text-muted-foreground">
                    Restore default sample channels, videos, thumbnails, and scheduled jobs.
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setResetConfirmOpen(true)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={resetConfirmOpen}
        onOpenChange={setResetConfirmOpen}
        title="Reset Demo Workspace?"
        description="This clears local Stage 1 edits in your browser and restores the initial sample channels, videos, and upload jobs."
        confirmLabel="Reset Demo Data"
        destructive
        onConfirm={resetDemoWorkspace}
      />
    </div>
  );
}
