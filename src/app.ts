import { resolve } from "node:path";
import { readProject } from "./manifest";

const { app, release } = readProject(resolve(import.meta.dir, ".."));
export const APP_SCHEMA = app;

type Unit = Parameters<typeof release>[0];
export function getVersion(unit: Unit) {
  return release(unit).version;
}
export function getApiPath(route: string) {
  if (!APP_SCHEMA.features.api) throw new Error("API disabled");
  if (!route || route.startsWith("/") || route.includes("..")) throw new Error("Invalid API route");
  return `${APP_SCHEMA.features.api.prefix}/${route}`;
}
export function getUserAgent(unit: Unit) {
  if (!APP_SCHEMA.features.api) throw new Error("API disabled");
  const { name, version } = release(unit);
  return `${name.replace(/^@/, "").replace("/", "-")}/${version}`;
}
