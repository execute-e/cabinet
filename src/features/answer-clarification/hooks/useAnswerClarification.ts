import { OrderApi } from "@/src/entities/order";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { answerClarification } from "../api/answer-clarification";

export function useAnswerClarification(orderId: string) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return useMutation({
    mutationFn: (answer: string) => answerClarification(orderId, answer),
    onSuccess: ({ nextState }) => {
      // * the mock BFF is stateless: move the demo state in the URL so switcher and data follow the order
      const params = new URLSearchParams(searchParams.toString());
      params.set("state", nextState);
      router.replace(`${pathname}?${params}`, { scroll: false });
      return queryClient.invalidateQueries({ queryKey: [OrderApi.baseKey] });
    },
  });
}
