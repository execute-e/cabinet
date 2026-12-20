import { DEMO_ORDER_ID } from "@/src/shared/const/routes";
import { buildDemoOrder } from "@/mocks/demo-states";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/orders/[id]/invoice">) {
  const { id } = await ctx.params;
  const state = req.nextUrl.searchParams.get("state");
  const order = id === DEMO_ORDER_ID ? buildDemoOrder(state) : null;

  if (!order?.invoice) {
    return NextResponse.json(
      { statusCode: 404, message: "Счёт ещё не выставлен", error: "Not Found" },
      { status: 404 },
    );
  }

  const file = await readFile(path.join(process.cwd(), "mocks", "invoice-demo.pdf"));
  const filename = `schet-${order.invoice.number}.pdf`;

  return new NextResponse(file, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
