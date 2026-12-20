import { OrderApi } from "@/src/entities/order";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { answerClarification } from "../api/answer-clarification";

export function useAnswerClarification(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answer: string) => answerClarification(orderId, answer),
    // * response is just { ok }, so refetch the order to drop the stale question and CTA
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [OrderApi.baseKey] }),
  });
}
