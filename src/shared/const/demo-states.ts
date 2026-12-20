// * demo switcher options; shared so the client doesn't import mocks
export const DEFAULT_DEMO_STATE = "invoiced";

export const DEMO_STATE_OPTIONS = [
  { id: "received", label: "Заявка получена" },
  { id: "sourcing", label: "Идёт подбор" },
  { id: "clarification", label: "Нужно уточнение" },
  { id: "invoiced", label: "Счёт выставлен" },
  { id: "partial", label: "Оплачен частично" },
  { id: "overdue", label: "Оплата просрочена" },
  { id: "assembling", label: "Оплачен, комплектуем" },
  { id: "shipped", label: "Отгружен" },
  { id: "cancelled", label: "Отменена" },
] as const;

export type DemoStateId = (typeof DEMO_STATE_OPTIONS)[number]["id"];

export const isDemoState = (value: string | null | undefined): value is DemoStateId =>
  DEMO_STATE_OPTIONS.some((o) => o.id === value);

// * unknown or missing state falls back to the default so UI and data never disagree
export const normalizeDemoState = (value: string | null | undefined): DemoStateId =>
  isDemoState(value) ? value : DEFAULT_DEMO_STATE;
