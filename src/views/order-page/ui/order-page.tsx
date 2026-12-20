"use client";

import { useOrder } from "@/src/entities/order";
import { DemoStateSwitcher } from "@/src/features/demo-state-switcher";
import { isNotFoundError } from "@/src/shared/api/lib/api-error";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { OrderHeader } from "@/src/widgets/order-header";
import { OrderItems } from "@/src/widgets/order-items";
import { OrderSummary } from "@/src/widgets/order-summary";
import { OrderTimeline } from "@/src/widgets/order-timeline";
import { PaymentStatus } from "@/src/widgets/payment-status";
import { Requisites } from "@/src/widgets/requisites";
import { useSearchParams } from "next/navigation";

interface OrderPageProps {
  id: string;
}

export function OrderPage({ id }: OrderPageProps) {
  const state = useSearchParams().get("state") ?? undefined;
  const { data: order, isLoading, error } = useOrder(id, state);

  return (
    <>
      <DemoStateSwitcher orderId={id} state={state} />
      <main className="mx-auto max-w-5xl px-3 py-4 sm:px-4 md:py-10">
        {isLoading ? (
          <OrderPageSkeleton />
        ) : !order ? (
          <div role="alert" className="rounded-xl border bg-card p-8 text-center">
            <h1 className="text-lg font-semibold">
              {isNotFoundError(error) ? "Заявка не найдена" : "Не удалось загрузить заявку"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Проверьте ссылку или обновите страницу.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 md:gap-6">
            {/* * background refetch failed: keep showing cached data instead of the error screen */}
            {error && (
              <p role="status" className="rounded-md bg-warning-soft px-3 py-2 text-sm text-warning">
                Не удалось обновить данные, показана последняя загруженная версия.
              </p>
            )}
            <OrderHeader order={order} state={state} />
            {/* * two independent axes side by side: where the order is and what's with the money */}
            <div className="grid gap-4 md:grid-cols-2 md:gap-6">
              <OrderTimeline order={order} />
              <PaymentStatus order={order} />
            </div>
            <OrderItems order={order} />
            <OrderSummary order={order} />
            <Requisites order={order} />
          </div>
        )}
      </main>
    </>
  );
}

function OrderPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Загрузка заявки" className="flex flex-col gap-4 md:gap-6">
      <Skeleton className="h-36 w-full rounded-xl" />
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}
