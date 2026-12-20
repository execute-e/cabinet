import { MessageSquareReply, Phone } from "lucide-react";
import { AnswerClarificationButton } from "@/src/features/answer-clarification";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { formatKopecks } from "@/src/shared/lib/format";
import { cn } from "@/src/shared/lib/utils";
import { ITEM_STATUS_META, StatusBadge, getOrderTotals, isPriced } from "@/src/entities/order";
import type { Order, OrderItem } from "@/src/entities/order";

// * derive the line sum from qty × price; never trust lineTotalKopecks
const lineSum = (item: OrderItem) =>
  isPriced(item) ? item.quantity * item.unitPriceKopecks : null;

function Offer({ item, order }: { item: OrderItem; order: Order }) {
  const meta = ITEM_STATUS_META[item.status];
  const cancelled = order.processingStatus === "cancelled";
  if (item.status === "matched") {
    return (
      <div>
        <p className="text-xs text-muted-foreground">Мы предлагаем</p>
        {item.supplierName && <p className="font-medium">{item.supplierName}</p>}
        {item.supplierSku && (
          <p className="text-xs text-muted-foreground">Арт. {item.supplierSku}</p>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      {cancelled && item.status === "pending" ? (
        <StatusBadge tone="neutral">Не подобрано</StatusBadge>
      ) : (
        <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
      )}
      {item.status === "pending" && item.note && <p className="text-sm text-muted-foreground">{item.note}</p>}
      {order.invoice && !isPriced(item) && !cancelled && (
        <p className="text-xs text-muted-foreground">Не вошла в счёт {order.invoice.number}, выставим отдельный</p>
      )}
      {item.status === "clarification" && item.note && (
        <div className="rounded-md bg-warning-soft px-2.5 py-2 text-sm text-warning">
          <p className="mb-1 text-xs font-medium">Вопрос менеджера · {order.manager.name}</p>
          <p>{item.note}</p>
          {/* * reply in place opens the same dialog as the header CTA; phone is the fallback */}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
            <a
              href={`tel:${order.manager.phone.replace(/[^\d+]/g, "")}`}
              className="inline-flex items-center gap-1 underline-offset-2 hover:underline"
            >
              <Phone className="size-3.5" aria-hidden />
              Позвонить
            </a>
            <AnswerClarificationButton
              orderId={order.number}
              items={order.items}
              manager={order.manager}
              trigger={
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 underline-offset-2 hover:underline"
                >
                  <MessageSquareReply className="size-3.5" aria-hidden />
                  Ответить
                </button>
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}

// * one horizontal padding for every cell so gaps between columns are equal
const TH = "px-3 py-2 font-medium";
const TD = "px-3 py-4";
// * all columns left-aligned by design request; tabular-nums keeps digits even
const ETA_CELL = "pr-0";

// * every ETA ends with "после оплаты"; it moves to the column header instead of repeating in each row
const shortEta = (eta: string) => eta.replace(/\s*после оплаты$/i, "");

const Unpriced = ({ cancelled }: { cancelled: boolean }) => (
  <span className="text-muted-foreground">{cancelled ? "не подобрано, заявка отменена" : "ищем у поставщика"}</span>
);

function Price({ item, cancelled }: { item: OrderItem; cancelled: boolean }) {
  return isPriced(item) ? <>{formatKopecks(item.unitPriceKopecks)}</> : <Unpriced cancelled={cancelled} />;
}

function Sum({ item, cancelled }: { item: OrderItem; cancelled: boolean }) {
  const sum = lineSum(item);
  return sum === null ? <Unpriced cancelled={cancelled} /> : <>{formatKopecks(sum)}</>;
}

export function OrderItems({ order }: { order: Order }) {
  const { pricedCount, totalCount } = getOrderTotals(order);
  const cancelled = order.processingStatus === "cancelled";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>Товары</CardTitle>
        <span className="text-sm text-muted-foreground tabular-nums">
          подобрано {pricedCount} из {totalCount}
        </span>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-3 md:hidden">
          {order.items.map((item, i) => (
            <li key={item.id} className="flex flex-col gap-3 rounded-lg border p-3">
              <div>
                <p className="text-xs text-muted-foreground">Вы запросили · №{i + 1}</p>
                <p className="text-sm text-muted-foreground">{item.clientName}</p>
              </div>
              <Offer item={item} order={order} />
              {/* * one line "qty × price ... sum" instead of a 4-row list keeps the mobile page short */}
              <div className="flex items-baseline justify-between gap-3 border-t pt-3 text-sm tabular-nums">
                <span className="text-muted-foreground">
                  {item.quantity} {item.unit}
                  {isPriced(item) && <> × {formatKopecks(item.unitPriceKopecks)}</>}
                </span>
                <span className="font-medium">
                  <Sum item={item} cancelled={cancelled} />
                </span>
              </div>
              {item.shippingEta && (
                <p className="-mt-2 text-xs text-muted-foreground">Срок после оплаты: {shortEta(item.shippingEta)}</p>
              )}
            </li>
          ))}
        </ul>

        {/* * fixed layout: column widths must not jump between demo states */}
        <table className="hidden w-full table-fixed text-sm md:table">
          <colgroup>
            <col className="w-8" />
            <col />
            <col className="w-24" />
            <col className="w-28" />
            <col className="w-32" />
            <col className="w-40" />
          </colgroup>
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th className={cn(TH, "pl-0")}>№</th>
              <th className={TH}>Товар</th>
              <th className={TH}>Кол-во</th>
              <th className={TH}>Цена</th>
              <th className={TH}>Сумма</th>
              <th className={cn(TH, ETA_CELL)}>Срок после оплаты</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, i) => (
              <tr key={item.id} className="border-b align-top last:border-0">
                <td className={cn(TD, "pl-0 text-muted-foreground tabular-nums")}>{i + 1}</td>
                <td className={TD}>
                  <p className="mb-2 text-muted-foreground">
                    <span className="text-xs">Вы запросили: </span>
                    {item.clientName}
                  </p>
                  <Offer item={item} order={order} />
                </td>
                <td className={cn(TD, "whitespace-nowrap tabular-nums")}>
                  {item.quantity} {item.unit}
                </td>
                {isPriced(item) ? (
                  <>
                    <td className={cn(TD, "whitespace-nowrap tabular-nums")}>
                      <Price item={item} cancelled={cancelled} />
                    </td>
                    <td className={cn(TD, "font-medium whitespace-nowrap tabular-nums")}>
                      <Sum item={item} cancelled={cancelled} />
                    </td>
                  </>
                ) : (
                  // * dashes keep the price/sum columns aligned; the "searching" badge already explains why
                  <>
                    <td className={cn(TD, "text-muted-foreground")} aria-label="Цена не определена">—</td>
                    <td className={cn(TD, "text-muted-foreground")} aria-label="Сумма не определена">—</td>
                  </>
                )}
                <td className={cn(TD, ETA_CELL, "text-muted-foreground")}>{item.shippingEta ? shortEta(item.shippingEta) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
