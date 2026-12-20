export const DEMO_ORDER_ID = "853933";

export const ROUTES = {
  home: () => "/",
  order: (id: string, state?: string) =>
    `/orders/${encodeURIComponent(id)}${state ? `?${new URLSearchParams({ state })}` : ""}`,
};
