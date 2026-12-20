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
  if (item.status === "matched" && item.supplierName) {
    return (
      <div>
        <p className="text-xs text-muted-foreground">Мы предлагаем</p>
        <p className="font-medium">{item.supplierName}</p>
        {item.supplierSku && (
          <p className="text-xs text-muted-foreground">Арт. {item.supplierSku}</p>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
      {item.status === "pending" && item.note && <p className="text-sm text-muted-foreground">{item.note}</p>}
      {order.invoice && (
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

const Unpriced = () => <span className="text-muted-foreground">ищем у поставщика</span>;

function Price({ item }: { item: OrderItem }) {
  return isPriced(item) ? <>{formatKopecks(item.unitPriceKopecks)}</> : <Unpriced />;
}

function Sum({ item }: { item: OrderItem }) {
  const sum = lineSum(item);
  return sum === null ? <Unpriced /> : <>{formatKopecks(sum)}</>;
}

export function OrderItems({ order }: { order: Order }) {
  const { pricedCount, totalCount } = getOrderTotals(order);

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
              <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Кол-во</dt>
                <dd className="tabular-nums">
                  {item.quantity} {item.unit}
                </dd>
                {isPriced(item) ? (
                  <>
                    <dt className="text-muted-foreground">Цена</dt>
                    <dd className="tabular-nums">
                      <Price item={item} />
                    </dd>
                    <dt className="text-muted-foreground">Сумма</dt>
                    <dd className="font-medium tabular-nums">
                      <Sum item={item} />
                    </dd>
                  </>
                ) : (
                  <>
                    <dt className="text-muted-foreground">Цена и сумма</dt>
                    <dd>
                      <Unpriced />
                    </dd>
                  </>
                )}
                {item.shippingEta && (
                  <>
                    <dt className="text-muted-foreground">Срок</dt>
                    <dd>{item.shippingEta}</dd>
                  </>
                )}
              </dl>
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
              <th className={cn(TH)}>Кол-во</th>
              <th className={cn(TH)}>Цена</th>
              <th className={cn(TH)}>Сумма</th>
              <th className={cn(TH, ETA_CELL)}>Срок</th>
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
                      <Price item={item} />
                    </td>
                    <td className={cn(TD, "font-medium whitespace-nowrap tabular-nums")}>
                      <Sum item={item} />
                    </td>
                  </>
                ) : (
                  // * dashes keep the price/sum columns aligned; the "searching" badge already explains why
                  <>
                    <td className={cn(TD, "text-muted-foreground")} aria-label="Цена не определена">—</td>
                    <td className={cn(TD, "text-muted-foreground")} aria-label="Сумма не определена">—</td>
                  </>
                )}
                <td className={cn(TD, ETA_CELL, "text-muted-foreground")}>{item.shippingEta ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
