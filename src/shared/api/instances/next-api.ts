import { createApi } from "../lib/json-api";

// * the browser only talks to our BFF, the BFF talks to the accounting system
export const nextApi = createApi("/api/");
