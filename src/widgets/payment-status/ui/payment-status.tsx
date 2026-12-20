import { PAYMENT_STATUS_META, StatusBadge, type Order } from "@/src/entities/order";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { formatDate, formatKopecks } from "@/src/shared/lib/format";
import { cn } from "@/src/shared/lib/utils";

interface PaymentStatusProps {
  order: Order;
}

export function PaymentStatus({ order }: PaymentStatusProps) {
  const meta = PAYMENT_STATUS_META[order.paymentStatus];
  const { invoice } = order;
  const overdue = order.paymentStatus === "overdue";
  const cancelled = order.processingStatus === "cancelled";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Оплата</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
          <p className="text-sm text-muted-foreground">
            {cancelled && !invoice ? "Оплата не требуется: заявка отменена." : meta.description}
          </p>
        </div>

        {invoice ? (
          <>
            {(() => {
              const remaining = Math.max(invoice.amountKopecks - invoice.paidKopecks, 0);
              const percent = invoice.amountKopecks
                ? Math.min(Math.round((invoice.paidKopecks / invoice.amountKopecks) * 100), 100)
                : 0;
              return (
                <>
                  <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
                    <dt className="text-muted-foreground">Сумма счёта</dt>
                    <dd className="text-right font-medium tabular-nums">{formatKopecks(invoice.amountKopecks)}</dd>
                    <dt className="text-muted-foreground">Оплачено</dt>
                    <dd className="text-right tabular-nums">{formatKopecks(invoice.paidKopecks)}</dd>
                    <dt className="text-muted-foreground">Осталось оплатить</dt>
                    <dd className="text-right font-semibold tabular-nums">{formatKopecks(remaining)}</dd>
                  </dl>
                  <div
                    role="progressbar"
                    aria-label="Оплачено"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    className="h-2 overflow-hidden rounded-full bg-muted"
                  >
                    <div className="h-full rounded-full bg-success transition-all" style={{ width: `${percent}%` }} />
                  </div>
                </>
              );
            })()}
            {order.paymentStatus !== "paid" && (
              <p className={cn("text-sm", overdue ? "font-medium text-destructive" : "text-muted-foreground")}>
                Оплатить до {formatDate(invoice.dueAt)}
              </p>
            )}
            <div className="border-t pt-3 text-xs text-muted-foreground">
              <p>Счёт № {invoice.number}</p>
              <p className="mt-1">{invoice.note}</p>
            </div>
          </>
        ) : (
          !cancelled && (
            <p className="text-sm text-muted-foreground">
              Счёт будет выставлен, когда менеджер завершит подбор позиций.
            </p>
          )
        )}
      </CardContent>
    </Card>
  );
}
