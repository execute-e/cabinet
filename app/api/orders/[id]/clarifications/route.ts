import { NextResponse, type NextRequest } from "next/server";
import { validateAnswer } from "@/src/entities/order";
import { DEMO_ORDER_ID } from "@/src/shared/const/routes";

export async function POST(req: NextRequest, ctx: RouteContext<"/api/orders/[id]/clarifications">) {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const answer = typeof body?.answer === "string" ? body.answer : "";

  if (id !== DEMO_ORDER_ID) {
    return NextResponse.json({ statusCode: 404, message: "Заявка не найдена", error: "Not Found" }, { status: 404 });
  }
  // * never trust the client-side check: the same rules run here
  const error = validateAnswer(answer);
  if (error) {
    return NextResponse.json({ statusCode: 400, message: error, error: "Bad Request" }, { status: 400 });
  }

  // * mock: a real backend would forward the answer and move the order to sourcing
  return NextResponse.json({ ok: true, nextState: "sourcing" }, { status: 202 });
}
