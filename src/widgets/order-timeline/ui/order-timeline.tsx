import {
  PROCESSING_FLOW,
  PROCESSING_STATUS_META,
  TONE_CLASSES,
  type Order,
  type ProcessingStatus,
} from "@/src/entities/order";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { formatDateTime } from "@/src/shared/lib/format";
import { cn } from "@/src/shared/lib/utils";
import { Check } from "lucide-react";

interface OrderTimelineProps {
  order: Order;
}

type StepState = "done" | "current" | "future";

function buildSteps(order: Order): ProcessingStatus[] {
  const { processingStatus: status, history } = order;
  if (status === "cancelled") {
    const seen = history.map((e) => e.status);
    const done = PROCESSING_FLOW.filter((s) => seen.includes(s));
    return [...done, "cancelled"];
  }
  const flow: ProcessingStatus[] = [...PROCESSING_FLOW];
  // * clarification is a side branch: shown while active and kept once it happened
  if (status === "clarification" || history.some((e) => e.status === "clarification")) flow.splice(flow.indexOf("sourcing") + 1, 0, "clarification");
  return flow;
}

export function OrderTimeline({ order }: OrderTimelineProps) {
  const steps = buildSteps(order);
  const currentIdx = steps.indexOf(order.processingStatus);
  const at = (s: ProcessingStatus) => order.history.find((e) => e.status === s)?.at;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ход обработки</CardTitle>
      </CardHeader>
      <CardContent>
        <ol>
          {steps.map((s, i) => {
            const state: StepState = i < currentIdx ? "done" : i === currentIdx ? "current" : "future";
            const meta = PROCESSING_STATUS_META[s];
            const tone = TONE_CLASSES[meta.tone];
            const time = at(s);
            const isLast = i === steps.length - 1;
            // * a terminal state (shipped) reads as finished, not as "in progress"
            const finished = state === "current" && s === "shipped";
            return (
              <li
                key={s}
                aria-current={state === "current" ? "step" : undefined}
                className="relative flex gap-3 pb-6 last:pb-0"
              >
                {!isLast && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-7 left-3.5 -ml-px h-[calc(100%-1.75rem)] w-0.5",
                      state === "done" ? "bg-success" : "bg-border",
                    )}
                  />
                )}
                <span
                  aria-hidden
                  className={cn(
                    "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2",
                    state === "done" && "border-success bg-success text-white",
                    state === "current" && cn("border-transparent", tone.soft),
                    state === "future" && "border-border bg-background",
                  )}
                >
                  {state === "done" || finished ? (
                    <Check className={cn("size-4", finished && "text-success")} />
                  ) : state === "current" ? (
                    <span className={cn("size-2.5 rounded-full", tone.dot)} />
                  ) : null}
                </span>
                <div className="min-w-0 pt-0.5">
                  <p
                    className={cn(
                      "text-sm leading-6",
                      state === "current" && "font-semibold",
                      state === "future" && "text-muted-foreground",
                    )}
                  >
                    {meta.label}
                    {state === "done" && <span className="sr-only"> — выполнено</span>}
                  </p>
                  {state !== "future" && time && (
                    <p className="text-xs text-muted-foreground">{formatDateTime(time)}</p>
                  )}
                  {state === "current" && (
                    <p className="mt-1 text-sm text-muted-foreground">{s === "invoiced" && order.paymentStatus === "overdue"
                        ? "Срок оплаты счёта истёк. Для продолжения нужно обновить счёт."
                        : meta.description}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
