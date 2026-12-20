// * BFF routes, relative to nextApi base url
export const BACKEND_ROUTES = {
  order: (id: string, state?: string) =>
    `orders/${encodeURIComponent(id)}${state ? `?${new URLSearchParams({ state })}` : ""}`,
  orderInvoice: (id: string, state?: string) =>
    `/api/orders/${encodeURIComponent(id)}/invoice${state ? `?${new URLSearchParams({ state })}` : ""}`,
  orderClarifications: (id: string) => `orders/${encodeURIComponent(id)}/clarifications`,
};
