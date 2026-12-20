import { DEMO_ORDER_ID, ROUTES } from "@/src/shared/const/routes";
import { redirect } from "next/navigation";

export default function Home() {
  redirect(ROUTES.order(DEMO_ORDER_ID));
}
