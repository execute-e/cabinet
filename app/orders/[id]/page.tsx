import { DEMO_ORDER_ID } from "@/src/shared/const/routes";
import { OrderPage } from "@/src/views/order-page";
import { Suspense } from "react";

export function generateStaticParams() {
  return [{ id: DEMO_ORDER_ID }];
}

// * params are read inside Suspense so the shell stays instant
async function OrderPageById({ params }: Pick<PageProps<"/orders/[id]">, "params">) {
  const { id } = await params;
  return <OrderPage id={id} />;
}

export default function Page({ params }: PageProps<"/orders/[id]">) {
  return (
    <Suspense>
      <OrderPageById params={params} />
    </Suspense>
  );
}
