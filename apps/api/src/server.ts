import os from "node:os";
import { app, prefix } from "./app";
import { lanAddress } from "./network";

const server = Bun.serve({
  hostname: "0.0.0.0",
  port: Number(Bun.env.PORT ?? 3000),
  fetch: app.fetch,
});
const advertisedUrl = new URL(`${prefix}/openapi.json`, server.url);
advertisedUrl.hostname = lanAddress(os.networkInterfaces());
console.log(advertisedUrl.href);
