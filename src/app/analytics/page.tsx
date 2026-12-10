"use client";

import * as React from "react";
import { Eye, Clock, UserPlus, DollarSign, TrendingUp } from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import { formatCompactNumber } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DemoBadge, IntegrationNoticeBanner } from "@/components/ui/demo-badge";

type RangePreset = "7d" | "30d" | "90d" | "custom";
type ChartMetric = "views" | "watchTimeHours" | "subscribersGained";

export default function AnalyticsPage() {
  const { channels, uploadJobs, analyticsSeries, integrations } = useWorkspace();

  const [channelFilter, setChannelFilter] = React.useState<string>("all");
  const [preset, setPreset] = React.useState<RangePreset>("30d");
  const [customStart, setCustomStart] = React.useState("2026-11-07");
  const [customEnd, setCustomEnd] = React.useState("2026-12-06");
  const [chartMetric, setChartMetric] = React.useState<ChartMetric>("views");
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const filteredPoints = React.useMemo(() => {
    const endDate = new Date("2026-12-06T00:00:00Z");
    let startStr = "2026-11-07";
    let endStr = "2026-12-06";

    if (preset === "7d") {
      const s = new Date(endDate);
      s.setUTCDate(endDate.getUTCDate() - 6);
      startStr = s.toISOString().slice(0, 10);
    } else if (preset === "30d") {
      const s = new Date(endDate);
      s.setUTCDate(endDate.getUTCDate() - 29);
      startStr = s.toISOString().slice(0, 10);
    } else if (preset === "90d") {
      const s = new Date(endDate);
      s.setUTCDate(endDate.getUTCDate() - 89);
      startStr = s.toISOString().slice(0, 10);
    } else {
      startStr = customStart || "2026-11-07";
      endStr = customEnd || "2026-12-06";
    }

    return analyticsSeries.filter((p) => {
      if (channelFilter !== "all" && p.channelId !== channelFilter) return false;
      return p.date >= startStr && p.date <= endStr;
    });
  }, [analyticsSeries, channelFilter, preset, customStart, customEnd]);

  // Aggregate by date for time-series chart
  const dailyTotals = React.useMemo(() => {
    const map = new Map<
      string,
      {
        date: string;
        views: number;
        watchTimeHours: number;
        subscribersGained: number;
        estimatedRevenueUsd: number;
      }
    >();

    filteredPoints.forEach((p) => {
      const existing = map.get(p.date) ?? {
        date: p.date,
        views: 0,
        watchTimeHours: 0,
        subscribersGained: 0,
        estimatedRevenueUsd: 0,
      };
      existing.views += p.views;
      existing.watchTimeHours += p.watchTimeHours;
      existing.subscribersGained += p.subscribersGained;
      existing.estimatedRevenueUsd += p.estimatedRevenueUsd;
      map.set(p.date, existing);
    });

    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredPoints]);

  const totals = React.useMemo(() => {
    return dailyTotals.reduce(
      (acc, d) => ({
        views: acc.views + d.views,
        watchTimeHours: acc.watchTimeHours + d.watchTimeHours,
        subscribersGained: acc.subscribersGained + d.subscribersGained,
        estimatedRevenueUsd: acc.estimatedRevenueUsd + d.estimatedRevenueUsd,
      }),
      { views: 0, watchTimeHours: 0, subscribersGained: 0, estimatedRevenueUsd: 0 }
    );
  }, [dailyTotals]);

  // Per-channel comparison totals for selected range
  const channelComparison = React.useMemo(() => {
    return channels.map((ch) => {
      const pts = filteredPoints.filter((p) => p.channelId === ch.id);
      const views = pts.reduce((s, p) => s + p.views, 0);
      const watchTime = pts.reduce((s, p) => s + p.watchTimeHours, 0);
      const subs = pts.reduce((s, p) => s + p.subscribersGained, 0);
      const rev = pts.reduce((s, p) => s + p.estimatedRevenueUsd, 0);
      return { channel: ch, views, watchTime, subs, rev };
    });
  }, [channels, filteredPoints]);

  const maxChannelViews = Math.max(
    1,
    ...channelComparison.map((c) => c.views)
  );

  // SVG Chart Geometry
  const chartW = 720;
  const chartH = 220;
  const padX = 16;
  const padY = 18;
  const values = dailyTotals.map((d) => d[chartMetric]);
  const maxVal = Math.max(10, ...values);

  const coords = dailyTotals.map((d, idx) => {
    const x =
      dailyTotals.length <= 1
        ? chartW / 2
        : padX + (idx / (dailyTotals.length - 1)) * (chartW - padX * 2);
    const y =
      chartH - padY - (d[chartMetric] / maxVal) * (chartH - padY * 2);
    return { x, y, point: d };
  });

  const linePath =
    coords.length > 0
      ? coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ")
      : "";
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x} ${chartH - padY} L ${coords[0].x} ${chartH - padY} Z`
      : "";

  const topVideos = uploadJobs
    .filter((j) => channelFilter === "all" || j.channelId === channelFilter)
    .filter((j) => j.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  const activePoint =
    hoveredIdx !== null && coords[hoveredIdx]
      ? coords[hoveredIdx].point
      : coords[coords.length - 1]?.point;

  return (
    <div className="space-y-6">
      {/* Header + Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
            <DemoBadge label="Demo Analytics" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Track views, watch time, subscriber growth, and channel comparisons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-48">
            <Select value={channelFilter} onValueChange={setChannelFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Channels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Connected Channels</SelectItem>
                {channels.map((ch) => (
                  <SelectItem key={ch.id} value={ch.id}>
                    {ch.channelName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="inline-flex rounded-lg border border-border bg-card p-1">
            {(
              [
                { id: "7d", label: "7D" },
                { id: "30d", label: "30D" },
                { id: "90d", label: "90D" },
                { id: "custom", label: "Custom" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreset(opt.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  preset === opt.id
                    ? "bg-accent text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {preset === "custom" && (
        <Card>
          <CardContent className="p-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">From:</span>
              <Input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">To:</span>
              <Input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="w-40"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {!integrations.googleOAuthConfigured && (
        <IntegrationNoticeBanner
          title="Showing Clearly Labeled Demo Analytics"
          setupStage="Stage 6 YouTube Analytics API"
          description="CreatorPilot never disguises sample figures as live YouTube data. Real YouTube Analytics metrics (and revenue where authorized) will load here after Stage 3 & Stage 6 setup."
        />
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Views (Demo)</span>
              <Eye className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2.5 text-2xl font-bold">
              {formatCompactNumber(totals.views)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Selected timeframe
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Watch Time (Demo)</span>
              <Clock className="h-4 w-4 text-blue-400" />
            </div>
            <p className="mt-2.5 text-2xl font-bold">
              {formatCompactNumber(totals.watchTimeHours)} hrs
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Estimated watch hours
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Subscribers Gained (Demo)</span>
              <UserPlus className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2.5 text-2xl font-bold">
              +{formatCompactNumber(totals.subscribersGained)}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Net channel growth
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Est. Revenue (Demo)</span>
              <DollarSign className="h-4 w-4 text-amber-300" />
            </div>
            <p className="mt-2.5 text-2xl font-bold">
              ${totals.estimatedRevenueUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Available when YPP &amp; scope authorized
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Time-Series Chart */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-accent" />
              Performance Trend (Demo Data)
            </CardTitle>
            <CardDescription className="mt-1">
              {activePoint
                ? `${activePoint.date}: ${activePoint.views.toLocaleString()} views • ${activePoint.watchTimeHours.toLocaleString()} hrs • +${activePoint.subscribersGained} subs`
                : "No data points in range"}
            </CardDescription>
          </div>
          <div className="inline-flex rounded-lg border border-border bg-background p-1">
            {(
              [
                { id: "views", label: "Views" },
                { id: "watchTimeHours", label: "Watch Time" },
                { id: "subscribersGained", label: "Subscribers" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setChartMetric(m.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  chartMetric === m.id
                    ? "bg-surface text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {dailyTotals.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              Adjust date range to display chart points.
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="h-56 w-full min-w-[480px]"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E83D45" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#E83D45" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal grid lines */}
                {[0.25, 0.5, 0.75].map((ratio) => {
                  const y = padY + ratio * (chartH - padY * 2);
                  return (
                    <line
                      key={ratio}
                      x1={padX}
                      x2={chartW - padX}
                      y1={y}
                      y2={y}
                      stroke="#252A36"
                      strokeDasharray="4 4"
                    />
                  );
                })}
                <path d={areaPath} fill="url(#chartGrad)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#E83D45"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                {coords.map((c, idx) => (
                  <g key={c.point.date}>
                    <rect
                      x={c.x - 8}
                      y={0}
                      width={16}
                      height={chartH}
                      fill="transparent"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                    {hoveredIdx === idx && (
                      <>
                        <line
                          x1={c.x}
                          x2={c.x}
                          y1={padY}
                          y2={chartH - padY}
                          stroke="#9299A8"
                          strokeDasharray="3 3"
                        />
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={5}
                          fill="#E83D45"
                          stroke="#F3F4F6"
                          strokeWidth={2}
                        />
                      </>
                    )}
                  </g>
                ))}
              </svg>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Channel Comparison + Top Videos */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Channel Comparison (Demo Data)</CardTitle>
            <CardDescription>
              Relative views and watch time per connected channel.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {channelComparison.map(({ channel, views, watchTime, subs }) => {
              const pct = Math.round((views / maxChannelViews) * 100);
              return (
                <div key={channel.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {channel.channelName}
                    </span>
                    <span className="text-muted-foreground">
                      {formatCompactNumber(views)} views •{" "}
                      {formatCompactNumber(watchTime)} hrs • +{subs} subs
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-background border border-border">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: channel.accentColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top-Performing Videos (Demo Data)</CardTitle>
            <CardDescription>
              Ranked by views across your active filter.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {topVideos.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No published video metrics for this filter yet.
              </p>
            ) : (
              topVideos.map((job) => {
                const ch = channels.find((c) => c.id === job.channelId);
                return (
                  <div
                    key={job.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/70 p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {job.thumbnailUrl && (
                        <img
                          src={job.thumbnailUrl}
                          alt={job.videoTitle}
                          className="h-10 w-16 rounded border border-border object-cover shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {job.videoTitle}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {ch?.channelName ?? "Unknown"}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold">
                      {formatCompactNumber(job.views)} views
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
