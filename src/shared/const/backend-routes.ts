// * BFF base url, shared by nextApi and plain links (e.g. file downloads)
export const NEXT_API_BASE_URL = "/api/";

// * BFF routes, relative to NEXT_API_BASE_URL
export const BACKEND_ROUTES = {
  order: (id: string, state?: string) =>
    `orders/${encodeURIComponent(id)}${state ? `?${new URLSearchParams({ state })}` : ""}`,
  orderInvoice: (id: string, state?: string) =>
    `orders/${encodeURIComponent(id)}/invoice${state ? `?${new URLSearchParams({ state })}` : ""}`,
  orderClarifications: (id: string) => `orders/${encodeURIComponent(id)}/clarifications`,
};
