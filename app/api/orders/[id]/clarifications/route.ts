import { NextResponse, type NextRequest } from "next/server";

export async function POST(req: NextRequest, ctx: RouteContext<"/api/orders/[id]/clarifications">) {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const answer = typeof body?.answer === "string" ? body.answer.trim() : "";

  if (id !== "853933" || !answer) {
    return NextResponse.json(
      { statusCode: 400, message: "Введите ответ", error: "Bad Request" },
      { status: 400 },
    );
  }

  // * mock: a real backend would forward the answer to the manager
  return NextResponse.json({ ok: true }, { status: 202 });
}
