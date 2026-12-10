import Link from "next/link";
import { FlaskConical, ArrowRight } from "lucide-react";
import { Badge } from "./badge";

export function DemoBadge({ label = "Demo Data" }: { label?: string }) {
  return (
    <Badge variant="warning" className="gap-1 font-normal">
      <FlaskConical className="h-3 w-3" />
      {label}
    </Badge>
  );
}

export function IntegrationNoticeBanner({
  title,
  description,
  setupStage,
}: {
  title: string;
  description: string;
  setupStage: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
          <FlaskConical className="h-4 w-4" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-amber-200">{title}</p>
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
              {setupStage}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>
      </div>
      <Link
        href="/settings"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
      >
        Integration Setup
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
