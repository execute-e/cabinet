import { NEXT_API_BASE_URL } from "@/src/shared/const/backend-routes";
import { createApi } from "../lib/json-api";

// * the browser only talks to our BFF, the BFF talks to the accounting system
export const nextApi = createApi(NEXT_API_BASE_URL);
