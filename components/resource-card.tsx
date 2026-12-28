import Link from "next/link";
import { FitBadge, TYPE_LABELS } from "@/components/resource-bits";
import { dateLabel } from "@/lib/dates";
import type { RankedResource } from "@/lib/fit";

type ResourceCardProps = { ranked: RankedResource; today: string; top?: boolean };

export function ResourceCard({ ranked, today, top }: ResourceCardProps) {
  const { resource, fit } = ranked;
  const note = fit.checks[0] ?? fit.reasons[0];
  return (
    <Link
      href={`/resource/${resource.id}`}
      className={`flex w-full flex-col gap-2 rounded-xl border outline-none transition-colors hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50 ${top ? "border-primary bg-accent p-5" : "bg-card p-4"}`}
    >
      <span className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          {TYPE_LABELS[resource.type]}
        </span>
        <FitBadge level={fit.level} />
      </span>
      <span className={`leading-snug font-semibold ${top ? "text-2xl" : "text-lg"}`}>
        {resource.name}
      </span>
      {top && <span>{resource.summary}</span>}
      <span className="text-sm font-medium">
        {resource.isFree ? "Free · " : "Check cost · "}
        {dateLabel(resource, today)}
      </span>
      {note && <span className="text-sm text-muted-foreground">{note}</span>}
      {top && (
        <span className="mt-1 border-t border-primary/20 pt-3">
          <strong className="font-semibold">First step:</strong> {resource.firstStep}
        </span>
      )}
    </Link>
  );
}
