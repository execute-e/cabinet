import {
  PAYMENT_STATUS_META,
  PROCESSING_STATUS_META,
  StatusBadge,
  type Order,
} from "@/src/entities/order";
import { AnswerClarificationButton } from "@/src/features/answer-clarification";
import { DownloadInvoiceButton } from "@/src/features/download-invoice";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import { formatDate, formatDateTime } from "@/src/shared/lib/format";
import { Phone } from "lucide-react";

interface OrderHeaderProps {
  order: Order;
  state?: string;
}

export function OrderHeader({ order, state }: OrderHeaderProps) {
  const meta = PROCESSING_STATUS_META[order.processingStatus];
  const { invoice, manager } = order;
  const download = (variant: "default" | "outline") => (
    <DownloadInvoiceButton
      orderId={order.number}
      state={state}
      invoice={invoice}
      variant={variant}
      className="w-full sm:w-auto"
    />
  );

  let cta: React.ReactNode = null;
  if (order.processingStatus === "clarification") {
    cta = <AnswerClarificationButton orderId={order.number} items={order.items} manager={order.manager} className="w-full sm:w-auto" />;
  } else if (order.paymentStatus === "overdue") {
    cta = (
      <>
        <Button asChild className="w-full sm:w-auto">
          <a href={`tel:${manager.phone.replace(/[^\d+]/g, "")}`}>
            <Phone />
            Связаться с менеджером
          </a>
        </Button>
        {invoice && download("outline")}
      </>
    );
  } else if (invoice) {
    const needsPayment =
      order.paymentStatus === "awaiting" || order.paymentStatus === "partial";
    cta = download(needsPayment ? "default" : "outline");
  }

  return (
    <Card>
      <CardContent className="grid gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-xl font-semibold sm:text-2xl">Заявка №{order.number}</h1>
          <span className="text-sm text-muted-foreground">от {formatDate(order.createdAt)}</span>
          <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
        </div>
        {/* * overdue invoice: the invoiced-step text would promise fixed prices */}
        <p className="text-sm sm:text-base">
          {order.processingStatus === "invoiced" && order.paymentStatus === "overdue"
            ? PAYMENT_STATUS_META.overdue.description
            : meta.description}
        </p>
        {order.processingStatus === "cancelled" && order.cancelReason && (
          <p className="text-sm text-muted-foreground">{order.cancelReason}</p>
        )}
        {cta && <div className="flex flex-col gap-2 sm:flex-row">{cta}</div>}
        <p className="text-xs text-muted-foreground">Обновлено {formatDateTime(order.updatedAt)}</p>
      </CardContent>
    </Card>
  );
}
