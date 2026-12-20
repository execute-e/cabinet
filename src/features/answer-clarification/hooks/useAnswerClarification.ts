import { useMutation } from "@tanstack/react-query";
import { answerClarification } from "../api/answer-clarification";

export function useAnswerClarification(orderId: string) {
  return useMutation({
    mutationFn: (answer: string) => answerClarification(orderId, answer),
  });
}
