import { ApiError } from "./api-error";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type RequestOptions = Omit<RequestInit, "method"> & { json?: unknown };

interface JsonFetchWrapperParams {
  baseUrl: string;
  path: string;
  method: HttpMethod;
  options?: RequestOptions;
}

const buildHeaders = (json: unknown, userHeaders?: HeadersInit) => {
  const headers = new Headers();
  if (json !== undefined) headers.set("Content-Type", "application/json");
  if (userHeaders) {
    new Headers(userHeaders).forEach((value, key) => headers.set(key, value));
  }

  return headers;
};

// * same shape as in mediarate, without the auth branch: the prototype has no login
async function jsonFetchWrapper<T>({
  baseUrl,
  path,
  method,
  options = {},
}: JsonFetchWrapperParams): Promise<T> {
  const { headers, body, json, ...rest } = options;

  const res = await fetch(`${baseUrl}${path}`, {
    ...rest,
    headers: buildHeaders(json, headers),
    body: json !== undefined ? JSON.stringify(json) : body,
    method,
  });

  if (!res.ok) {
    throw await ApiError.from(res);
  }

  if (res.status === 204) return undefined as T;

  return (await res.json()) as T;
}

export function createApi(baseUrl: string) {
  const createMethod = (method: HttpMethod) => {
    return <T>(path: string, options?: RequestOptions) =>
      jsonFetchWrapper<T>({ baseUrl, path, method, options });
  };

  return {
    get: createMethod("GET"),
    post: createMethod("POST"),
    put: createMethod("PUT"),
    patch: createMethod("PATCH"),
    delete: createMethod("DELETE"),
  };
}
