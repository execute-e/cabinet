import { Card, CardContent } from "@/src/shared/components/ui/card";
import { formatKopecks } from "@/src/shared/lib/format";
import { getOrderTotals } from "@/src/entities/order";
import type { Order } from "@/src/entities/order";
import { pluralize } from "../lib/pluralize";

const positions = (n: number) => pluralize(n, "позиция", "позиции", "позиций");
const isOne = (n: number) => n % 10 === 1 && n % 100 !== 11;

export function OrderSummary({ order }: { order: Order }) {
  const cancelled = order.processingStatus === "cancelled";
  const { totalKopecks, pricedCount, totalCount, unpricedCount, isFinal } = getOrderTotals(order);

  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">{order.invoice && pricedCount > 0 ? "Сумма счёта" : "Итого по подобранным"}</p>
        {pricedCount === 0 ? (
          <p className="text-lg font-semibold">{cancelled ? "Цены не определены" : "Цены появятся после подбора"}</p>
        ) : (
          <p className="text-2xl font-semibold tabular-nums">{formatKopecks(totalKopecks)}</p>
        )}
        <p className="text-sm text-muted-foreground tabular-nums">
          {pricedCount} из {totalCount} {pluralize(totalCount, "позиции", "позиций", "позиций")}
        </p>
        {cancelled && unpricedCount > 0 && (
          <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
            Заявка отменена: {unpricedCount} {positions(unpricedCount)} не подобрано.
          </p>
        )}
        {!cancelled && !isFinal && pricedCount > 0 && (
          <p className="rounded-md bg-warning-soft px-3 py-2 text-sm text-warning">
            {order.invoice ? (
              // * the invoice amount is fixed, so the rest goes to a separate invoice, not "added later"
              <>
                Счёт {order.invoice.number} выставлен на {pricedCount} {positions(pricedCount)}, его можно
                оплачивать. {unpricedCount} {positions(unpricedCount)} ещё в подборе: на{" "}
                {isOne(unpricedCount) ? "неё" : "них"} выставим отдельный счёт.
              </>
            ) : (
              <>
                Итог предварительный: {unpricedCount} {positions(unpricedCount)} ещё в подборе,{" "}
                {isOne(unpricedCount) ? "её" : "их"} стоимость добавим после подбора.
              </>
            )}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
