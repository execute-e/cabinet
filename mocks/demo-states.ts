import type {
  DemoStateInfo,
  Invoice,
  Order,
  OrderEvent,
  OrderItem,
  PaymentStatus,
  ProcessingStatus,
} from "@/src/entities/order";
import { DEFAULT_DEMO_STATE, DEMO_STATE_OPTIONS, type DemoStateId } from "@/src/shared/const/demo-states";
import raw from "./order.json";

// * the training data as given: 9 lines matched, 1 waiting, invoice issued, unpaid
const baseItems = raw.items as OrderItem[];

const TEE_QUESTION =
  "Тройника DN160/110 под 45° нет в наличии у поставщиков. Подойдёт ли вариант под 87° (срок 3–5 дней) или ждём 45° около двух недель?";

const unmatch = (item: OrderItem): OrderItem => ({
  ...item,
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
  status: "pending",
});

const itemsMatchedUpTo = (count: number) =>
  baseItems.map((item, index) => (index < count ? item : unmatch(item)));

const itemsWithClarification = baseItems.map((item) =>
  item.status === "pending"
    ? {
        ...item,
        status: "clarification" as const,
        note: TEE_QUESTION,
      }
    : item,
);

// * after the clarification the buyer chose to wait for 45°: the tee stays unpriced and goes to a separate invoice
const itemsAfterAnswer = baseItems.map((item) =>
  item.status === "pending"
    ? { ...item, note: "Вы решили ждать 45°: поставщик привезёт около 6 января, отгрузим отдельно." }
    : item,
);

const t = (iso: string) => `2026-12-${iso}:00+03:00`;

const HISTORY: Record<ProcessingStatus, OrderEvent[]> = {
  received: [{ status: "received", at: t("18T10:12") }],
  sourcing: [
    { status: "received", at: t("18T10:12") },
    { status: "sourcing", at: t("18T11:40") },
  ],
  clarification: [
    { status: "received", at: t("18T10:12") },
    { status: "sourcing", at: t("18T11:40") },
    { status: "clarification", at: t("19T15:05") },
  ],
  invoiced: [
    { status: "received", at: t("18T10:12") },
    { status: "sourcing", at: t("18T11:40") },
    { status: "clarification", at: t("19T15:05") },
    { status: "invoiced", at: t("19T17:30") },
  ],
  assembling: [
    { status: "received", at: t("18T10:12") },
    { status: "sourcing", at: t("18T11:40") },
    { status: "clarification", at: t("19T15:05") },
    { status: "invoiced", at: t("19T17:30") },
    { status: "assembling", at: t("20T09:15") },
  ],
  shipped: [
    { status: "received", at: t("18T10:12") },
    { status: "sourcing", at: t("18T11:40") },
    { status: "clarification", at: t("19T15:05") },
    { status: "invoiced", at: t("19T17:30") },
    { status: "assembling", at: t("20T09:15") },
    { status: "shipped", at: t("23T14:00") },
  ],
  cancelled: [
    { status: "received", at: t("18T10:12") },
    { status: "sourcing", at: t("18T11:40") },
    { status: "cancelled", at: t("19T12:00") },
  ],
};

// * same rule as getOrderTotals: only matched lines with a price count
const invoiceTotalKopecks = baseItems.reduce(
  (sum, item) =>
    item.status === "matched" && item.unitPriceKopecks !== null
      ? sum + item.quantity * item.unitPriceKopecks
      : sum,
  0,
);

const invoice = (paidKopecks = 0, dueAt = t("24T23:59")): Invoice => ({
  number: raw.invoice.number,
  filename: raw.invoice.filename,
  isTraining: raw.invoice.isTraining,
  note: raw.invoice.note,
  issuedAt: t("19T17:30"),
  dueAt,
  amountKopecks: invoiceTotalKopecks,
  paidKopecks,
});

interface DemoState {
  id: DemoStateId;
  processingStatus: ProcessingStatus;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  invoice: Invoice | null;
  cancelReason?: string;
}

export const DEMO_STATES: DemoState[] = [
  {
    id: "received",
    processingStatus: "received",
    paymentStatus: "not_invoiced",
    items: itemsMatchedUpTo(0),
    invoice: null,
  },
  {
    id: "sourcing",
    processingStatus: "sourcing",
    paymentStatus: "not_invoiced",
    items: itemsMatchedUpTo(6),
    invoice: null,
  },
  {
    id: "clarification",
    processingStatus: "clarification",
    paymentStatus: "not_invoiced",
    items: itemsWithClarification,
    invoice: null,
  },
  {
    id: "invoiced",
    processingStatus: "invoiced",
    paymentStatus: "awaiting",
    items: itemsAfterAnswer,
    invoice: invoice(),
  },
  {
    id: "partial",
    processingStatus: "invoiced",
    paymentStatus: "partial",
    items: itemsAfterAnswer,
    invoice: invoice(Math.round(invoiceTotalKopecks / 2)),
  },
  {
    id: "overdue",
    processingStatus: "invoiced",
    paymentStatus: "overdue",
    items: itemsAfterAnswer,
    invoice: invoice(0, t("19T23:59")),
  },
  {
    id: "assembling",
    processingStatus: "assembling",
    paymentStatus: "paid",
    items: itemsAfterAnswer,
    invoice: invoice(invoiceTotalKopecks),
  },
  {
    id: "shipped",
    processingStatus: "shipped",
    paymentStatus: "paid",
    items: itemsAfterAnswer,
    invoice: invoice(invoiceTotalKopecks),
  },
  {
    id: "cancelled",
    processingStatus: "cancelled",
    paymentStatus: "not_invoiced",
    items: itemsMatchedUpTo(6),
    invoice: null,
    cancelReason: "Отменена по вашей просьбе 19 декабря: вы нашли товар у другого поставщика.",
  },
];

export const DEMO_STATE_LIST: DemoStateInfo[] = [...DEMO_STATE_OPTIONS];

export function buildDemoOrder(stateId?: string | null): Order | null {
  // * unknown state falls back to the default instead of a misleading 404
  const state =
    DEMO_STATES.find((s) => s.id === stateId) ??
    DEMO_STATES.find((s) => s.id === DEFAULT_DEMO_STATE);
  if (!state) return null;

  const history = HISTORY[state.processingStatus];

  return {
    number: raw.number,
    createdAt: history[0].at,
    updatedAt: history[history.length - 1].at,
    currency: "RUB",
    processingStatus: state.processingStatus,
    paymentStatus: state.paymentStatus,
    history,
    payer: raw.payer,
    manager: {
      name: "Учебный менеджер",
      phone: "+7 000 000-00-00",
      email: "manager@example.com",
    },
    invoice: state.invoice,
    items: state.items,
    cancelReason: state.cancelReason,
  };
}
