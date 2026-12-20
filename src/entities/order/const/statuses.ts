import type {
  OrderItemStatus,
  PaymentStatus,
  ProcessingStatus,
} from "../model/types";

export type StatusTone = "neutral" | "progress" | "action" | "success" | "danger";

interface StatusMeta {
  label: string;
  // * what is happening right now, in the buyer's words
  description: string;
  tone: StatusTone;
  actionRequired: boolean;
}

// * main happy path, used to draw the timeline; clarification and cancelled are side branches
export const PROCESSING_FLOW = [
  "received",
  "sourcing",
  "invoiced",
  "assembling",
  "shipped",
] as const satisfies readonly ProcessingStatus[];

export const PROCESSING_STATUS_META: Record<ProcessingStatus, StatusMeta> = {
  received: {
    label: "Заявка получена",
    description: "Менеджер проверяет список и скоро начнёт подбор товаров.",
    tone: "neutral",
    actionRequired: false,
  },
  sourcing: {
    label: "Подбираем товары",
    description: "Ищем позиции у поставщиков и уточняем цены и сроки.",
    tone: "progress",
    actionRequired: false,
  },
  clarification: {
    label: "Нужно ваше уточнение",
    description: "По некоторым позициям нужен ваш ответ, чтобы продолжить подбор.",
    tone: "action",
    actionRequired: true,
  },
  invoiced: {
    label: "Счёт выставлен",
    description: "Цены и сроки зафиксированы в счёте. После оплаты начнём комплектацию.",
    tone: "action",
    actionRequired: true,
  },
  assembling: {
    label: "Комплектуем заказ",
    description: "Оплата получена, собираем товары у поставщиков.",
    tone: "progress",
    actionRequired: false,
  },
  shipped: {
    label: "Заказ отгружен",
    description: "Товары переданы в доставку.",
    tone: "success",
    actionRequired: false,
  },
  cancelled: {
    label: "Заявка отменена",
    description: "Работа по заявке остановлена.",
    tone: "danger",
    actionRequired: false,
  },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusMeta> = {
  not_invoiced: {
    label: "Счёт ещё не выставлен",
    description: "Оплачивать пока ничего не нужно.",
    tone: "neutral",
    actionRequired: false,
  },
  awaiting: {
    label: "Ожидает оплаты",
    description: "Оплатите счёт, чтобы мы начали комплектацию.",
    tone: "action",
    actionRequired: true,
  },
  partial: {
    label: "Оплачен частично",
    description: "Получили часть суммы. Комплектацию начнём после полной оплаты.",
    tone: "action",
    actionRequired: true,
  },
  paid: {
    label: "Оплачен",
    description: "Оплата получена.",
    tone: "success",
    actionRequired: false,
  },
  overdue: {
    label: "Срок оплаты истёк",
    description: "Цены могли измениться. Свяжитесь с менеджером, чтобы обновить счёт.",
    tone: "danger",
    actionRequired: true,
  },
};

export const ITEM_STATUS_META: Record<OrderItemStatus, { label: string; tone: StatusTone }> = {
  matched: { label: "Подобрано", tone: "success" },
  pending: { label: "Ищем у поставщиков", tone: "progress" },
  clarification: { label: "Нужно уточнение", tone: "action" },
};
