"use client";

import { ROUTES } from "@/src/shared/const/routes";
import {
  DEFAULT_DEMO_STATE,
  DEMO_STATE_OPTIONS,
  normalizeDemoState,
} from "@/src/shared/const/demo-states";
import { ChevronDown, FlaskConical } from "lucide-react";
import { useRouter } from "next/navigation";

interface DemoStateSwitcherProps {
  orderId: string;
  state?: string;
}

// * reviewer-only control: lets you walk through every status without a real backend.
// * floating so it takes no space in the actual page layout
export function DemoStateSwitcher({ orderId, state }: DemoStateSwitcherProps) {
  const router = useRouter();
  const current = normalizeDemoState(state);

  return (
    <div className="fixed right-3 bottom-3 z-50 print:hidden">
      <label className="flex items-center gap-1.5 rounded-full border border-dashed bg-card/95 py-1 pr-2 pl-2.5 text-xs shadow-md backdrop-blur focus-within:ring-[3px] focus-within:ring-ring/50">
        <FlaskConical aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="sr-only">Демо-состояние заявки</span>
        <span className="relative flex items-center">
          <select
            value={current}
            onChange={(e) => {
              const id = e.target.value;
              router.replace(ROUTES.order(orderId, id === DEFAULT_DEMO_STATE ? undefined : id), {
                scroll: false,
              });
            }}
            className="cursor-pointer appearance-none bg-transparent pr-4 font-medium outline-none"
          >
            {DEMO_STATE_OPTIONS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-0 size-3 text-muted-foreground" />
        </span>
      </label>
    </div>
  );
}
