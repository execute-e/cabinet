import { nextApi } from "@/src/shared/api/instances/next-api";
import { isNotFoundError } from "@/src/shared/api/lib/api-error";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { queryOptions } from "@tanstack/react-query";
import type { Order } from "../model/types";

export const OrderApi = {
  baseKey: "order",
  byIdQueryOptions: (id: string, state?: string) =>
    queryOptions({
      queryKey: [OrderApi.baseKey, "details", id, state ?? "default"],
      queryFn: () => getOrderById(id, state),
      // * 404 won't fix itself, so don't waste time on retries
      retry: (failureCount, error) =>
        !isNotFoundError(error) && failureCount < 2,
    }),
};

export async function getOrderById(id: string, state?: string) {
  return nextApi.get<Order>(BACKEND_ROUTES.order(id, state));
}

export const getInvoiceUrl = (id: string, state?: string) =>
  BACKEND_ROUTES.orderInvoice(id, state);
