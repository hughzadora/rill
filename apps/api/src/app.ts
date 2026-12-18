import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { Hono } from "hono";
import { APP_SCHEMA } from "../../../src/index";

export const contractVersion = "2.0.0";
const { appCode, displayName, description, features } = APP_SCHEMA;
if (!features.api) throw new Error("API capability disabled");
export const prefix = features.api.prefix;

const error = z.strictObject({ error: z.enum(["invalid_request", "not_found", "internal_error"]) });
const health = z.strictObject({ status: z.literal("ok") });
const ready = z.strictObject({ status: z.literal("ready") });
const metadata = z.strictObject({
  appCode: z.literal(appCode),
  displayName: z.literal(displayName),
  description: z.literal(description),
});
function json<T extends z.ZodType>(schema: T, description: string) {
  return { description, content: { "application/json": { schema } } };
}
const failures = { 500: json(error, "Internal error") };
const routes = new OpenAPIHono({
  defaultHook(result, c) {
    if (!result.success) return c.json(error.parse({ error: "invalid_request" }), 400);
  },
});
routes.openapi(
  createRoute({
    method: "get",
    path: "/health",
    operationId: "health",
    responses: { 200: json(health, "Process is live"), ...failures },
  }),
  (c) => c.json(health.parse({ status: "ok" }), 200),
);
routes.openapi(
  createRoute({
    method: "get",
    path: "/ready",
    operationId: "readiness",
    responses: { 200: json(ready, "Metadata and routes initialized"), ...failures },
  }),
  (c) => c.json(ready.parse({ status: "ready" }), 200),
);
routes.openapi(
  createRoute({
    method: "get",
    path: "/metadata",
    operationId: "metadata",
    responses: {
      200: json(metadata, "Public project identity"),
      ...failures,
    },
  }),
  (c) => c.json(metadata.parse({ appCode, displayName, description }), 200),
);
routes.doc31("/openapi.json", {
  openapi: "3.1.0",
  info: { title: displayName, description, version: contractVersion },
  servers: [{ url: prefix }],
});

export const app = new Hono().basePath(prefix);
app.route("/", routes);
app.notFound((c) => c.json(error.parse({ error: "not_found" }), 404));
app.onError((_error, c) => c.json(error.parse({ error: "internal_error" }), 500));
