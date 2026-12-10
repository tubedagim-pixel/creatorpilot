"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Tv2,
  UploadCloud,
  Sparkles,
  Clock,
  CalendarDays,
  BarChart3,
  History,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  ChevronRight,
  Play,
  CheckCheck,
  FlaskConical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/context/workspace-context";
import { DemoBadge } from "@/components/ui/demo-badge";

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/channels", label: "Channels", icon: Tv2 },
  { href: "/upload", label: "Upload Videos", icon: UploadCloud },
  { href: "/ai-studio", label: "AI Studio", icon: Sparkles },
  { href: "/scheduler", label: "Scheduler", icon: Clock },
  { href: "/calendar", label: "Content Calendar", icon: CalendarDays },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/history", label: "Upload History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    profile,
    channels,
    uploadJobs,
    notifications,
    integrations,
    markAllNotificationsRead,
    markNotificationRead,
  } = useWorkspace();

  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);

  const searchRef = React.useRef<HTMLDivElement>(null);
  const notifRef = React.useRef<HTMLDivElement>(null);
  const profileRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  const unreadCount = notifications.filter((n) => !n.read).length;

  const isDemoMode =
    !integrations.supabaseConfigured || !integrations.googleOAuthConfigured;

  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [], channels: [], jobs: [] };

    return {
      pages: NAV_ITEMS.filter((p) => p.label.toLowerCase().includes(q)).slice(0, 3),
      channels: channels
        .filter(
          (c) =>
            c.channelName.toLowerCase().includes(q) ||
            c.channelHandle.toLowerCase().includes(q)
        )
        .slice(0, 3),
      jobs: uploadJobs
        .filter(
          (j) =>
            j.videoTitle.toLowerCase().includes(q) ||
            (j.youtubeVideoId ?? "").toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [searchQuery, channels, uploadJobs]);

  const hasSearchResults =
    searchResults.pages.length > 0 ||
    searchResults.channels.length > 0 ||
    searchResults.jobs.length > 0;

  const SidebarBody = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex h-full flex-col bg-sidebar border-r border-border">
      {/* Brand Logo */}
      <div className="flex h-16 items-center gap-3 px-5 border-b border-border">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent shadow-sm">
          <Play className="h-4 w-4 fill-white text-white ml-0.5" />
        </div>
        <div>
          <span className="text-base font-bold tracking-tight text-foreground">
            CreatorPilot
          </span>
          <p className="text-[11px] text-muted-foreground">
            Multi-Channel Studio
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-accent/15 text-white border border-accent/25"
                  : "text-muted-foreground hover:bg-surface hover:text-foreground border border-transparent"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-accent" : "text-muted-foreground"
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Status & User Profile Area */}
      <div className="border-t border-border p-3 space-y-2.5">
        {isDemoMode && (
          <Link
            href="/settings"
            onClick={onNavigate}
            className="flex items-center justify-between rounded-lg border border-amber-500/20 bg-amber-500/[0.06] px-3 py-2 text-xs text-amber-200 hover:bg-amber-500/10 transition-colors"
          >
            <span className="flex items-center gap-1.5 font-medium">
              <FlaskConical className="h-3.5 w-3.5 text-amber-300" />
              Stage 1 Demo Mode
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-amber-300" />
          </Link>
        )}

        <Link
          href="/settings"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg p-2 hover:bg-surface transition-colors"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface border border-border text-xs font-semibold text-foreground">
            {profile.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {profile.displayName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {channels.filter((c) => c.connectionStatus === "connected").length} active channels
            </p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[82vw] h-full">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 z-20 rounded-lg p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarBody onNavigate={() => setMobileNavOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6">
          {/* Left: Mobile Menu + Breadcrumbs */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-surface hover:text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <Link
                href="/"
                className="hidden sm:inline text-muted-foreground hover:text-foreground transition-colors"
              >
                CreatorPilot
              </Link>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-muted-foreground/60" />
              <span className="truncate font-semibold text-foreground">
                {currentNav.label}
              </span>
              {isDemoMode && (
                <span className="hidden md:inline-flex ml-2">
                  <DemoBadge label="Demo Workspace" />
                </span>
              )}
            </nav>
          </div>

          {/* Right: Search, Notifications, Avatar */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Search Input */}
            <div ref={searchRef} className="relative hidden sm:block w-56 md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search videos, channels, pages..."
                aria-label="Global search"
                className="h-9 w-full rounded-lg border border-border bg-card pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-accent"
              />

              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-2 shadow-2xl z-50">
                  {!hasSearchResults ? (
                    <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                      No matches for &ldquo;{searchQuery}&rdquo;
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {searchResults.pages.length > 0 && (
                        <div>
                          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Pages
                          </p>
                          {searchResults.pages.map((p) => (
                            <button
                              key={p.href}
                              type="button"
                              onClick={() => {
                                router.push(p.href);
                                setSearchOpen(false);
                                setSearchQuery("");
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-surface"
                            >
                              <p.icon className="h-3.5 w-3.5 text-accent" />
                              <span>{p.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.channels.length > 0 && (
                        <div>
                          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Channels
                          </p>
                          {searchResults.channels.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                router.push("/channels");
                                setSearchOpen(false);
                                setSearchQuery("");
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-surface"
                            >
                              <span className="truncate font-medium">
                                {c.channelName}
                              </span>
                              <span className="text-muted-foreground">
                                {c.channelHandle}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.jobs.length > 0 && (
                        <div>
                          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Videos &amp; Jobs
                          </p>
                          {searchResults.jobs.map((j) => (
                            <button
                              key={j.id}
                              type="button"
                              onClick={() => {
                                router.push("/history");
                                setSearchOpen(false);
                                setSearchQuery("");
                              }}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-surface"
                            >
                              <span className="truncate">{j.videoTitle}</span>
                              <span className="shrink-0 text-[10px] uppercase text-muted-foreground">
                                {j.status}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-surface hover:text-foreground transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card shadow-2xl z-50">
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <span className="text-xs font-semibold">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline"
                      >
                        <CheckCheck className="h-3 w-3" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 divide-y divide-border overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={cn(
                          "w-full px-4 py-3 text-left transition-colors hover:bg-surface",
                          !n.read && "bg-surface/40"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-foreground">
                            {n.title}
                          </span>
                          {!n.read && (
                            <span className="h-2 w-2 rounded-full bg-accent shrink-0" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                          {n.message}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-label="User profile menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold text-foreground hover:border-accent/60 transition-colors"
              >
                {profile.avatarInitials}
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-2xl z-50">
                  <div className="border-b border-border px-3 py-2">
                    <p className="text-xs font-semibold text-foreground">
                      {profile.displayName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {profile.email}
                    </p>
                  </div>
                  <div className="pt-1 space-y-0.5">
                    <Link
                      href="/channels"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs text-foreground hover:bg-surface"
                    >
                      Manage Channels
                    </Link>
                    <Link
                      href="/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-xs text-foreground hover:bg-surface"
                    >
                      Workspace Settings
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
