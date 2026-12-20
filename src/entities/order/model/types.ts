export type ProcessingStatus =
  | "received"
  | "sourcing"
  | "clarification"
  | "invoiced"
  | "assembling"
  | "shipped"
  | "cancelled";

export type PaymentStatus =
  | "not_invoiced"
  | "awaiting"
  | "partial"
  | "paid"
  | "overdue";

export type OrderItemStatus = "matched" | "pending" | "clarification";

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: OrderItemStatus;
  // * manager's question when status is "clarification"; otherwise the agreed plan for the line
  note?: string;
}

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface Invoice {
  number: string;
  filename: string;
  isTraining: boolean;
  note: string;
  issuedAt: string;
  dueAt: string;
  amountKopecks: number;
  paidKopecks: number;
}

export interface OrderEvent {
  at: string;
  status: ProcessingStatus;
}

export interface Manager {
  name: string;
  phone: string;
  email: string;
}

export interface Order {
  number: string;
  createdAt: string;
  updatedAt: string;
  currency: "RUB";
  processingStatus: ProcessingStatus;
  paymentStatus: PaymentStatus;
  history: OrderEvent[];
  payer: Payer;
  manager: Manager;
  // * null until the invoice is issued
  invoice: Invoice | null;
  items: OrderItem[];
  // * shown to the buyer only when processingStatus is "cancelled"
  cancelReason?: string;
}

export interface DemoStateInfo {
  id: string;
  label: string;
}
