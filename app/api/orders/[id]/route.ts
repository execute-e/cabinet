import { DEMO_ORDER_ID } from "@/src/shared/const/routes";
import { buildDemoOrder } from "@/mocks/demo-states";
import { NextResponse, type NextRequest } from "next/server";

// * BFF: in production this would call the accounting system and map its model
// * to the buyer-facing one; here it serves mocks for the chosen demo state
export async function GET(req: NextRequest, ctx: RouteContext<"/api/orders/[id]">) {
  const { id } = await ctx.params;
  const state = req.nextUrl.searchParams.get("state");
  const order = id === DEMO_ORDER_ID ? buildDemoOrder(state) : null;

  if (!order) {
    return NextResponse.json(
      { statusCode: 404, message: "Заявка не найдена", error: "Not Found" },
      { status: 404 },
    );
  }

  return NextResponse.json(order);
}
