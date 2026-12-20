import { nextApi } from "@/src/shared/api/instances/next-api";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";

export async function answerClarification(orderId: string, answer: string) {
  return nextApi.post<{ ok: true; nextState: string }>(BACKEND_ROUTES.orderClarifications(orderId), {
    json: { answer },
  });
}
