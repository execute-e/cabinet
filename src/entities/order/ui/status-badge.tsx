import { cn } from "@/src/shared/lib/utils";
import type { StatusTone } from "../const/statuses";

// * one place that maps a tone to colors, so every widget speaks the same visual language
export const TONE_CLASSES: Record<StatusTone, { badge: string; dot: string; soft: string }> = {
  neutral: { badge: "bg-muted text-muted-foreground", dot: "bg-muted-foreground", soft: "bg-muted" },
  progress: { badge: "bg-info-soft text-info", dot: "bg-info", soft: "bg-info-soft" },
  action: { badge: "bg-warning-soft text-warning", dot: "bg-warning", soft: "bg-warning-soft" },
  success: { badge: "bg-success-soft text-success", dot: "bg-success", soft: "bg-success-soft" },
  danger: { badge: "bg-danger-soft text-destructive", dot: "bg-destructive", soft: "bg-danger-soft" },
};

interface StatusBadgeProps {
  tone: StatusTone;
  children: React.ReactNode;
  className?: string;
}

export function StatusBadge({ tone, children, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONE_CLASSES[tone].badge,
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", TONE_CLASSES[tone].dot)} />
      {children}
    </span>
  );
}
