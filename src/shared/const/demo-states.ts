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
