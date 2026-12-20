import { useQuery } from "@tanstack/react-query";
import { OrderApi } from "../api/order-api";

export function useOrder(id: string, state?: string) {
  const { data, isLoading, error } = useQuery({
    ...OrderApi.byIdQueryOptions(id, state),
  });

  return { data, isLoading, error };
}
