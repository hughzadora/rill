import { resolve } from "node:path";
import { readProject } from "./manifest";

const { app, release } = readProject(resolve(import.meta.dir, ".."));
export const APP_SCHEMA = app;

const routePattern = /^[a-zA-Z0-9_~-][a-zA-Z0-9._~-]*(?:\/[a-zA-Z0-9_~-][a-zA-Z0-9._~-]*)*$/;
const agentName = /^(?:@[a-z0-9_.-]+\/)?[a-z0-9][a-z0-9_.-]*$/;
const agentVersion = /^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/;

type Unit = Parameters<typeof release>[0];
const api = APP_SCHEMA.features.api;
export function getVersion(unit: Unit) {
  return release(unit).version;
}
function apiPath(route: string) {
  if (!api) throw new Error("API disabled");
  if (!routePattern.test(route)) throw new Error("Invalid API route");
  return `${api.prefix}/${route}`;
}
export function formatUserAgent(unit: { name: string; version: string }) {
  if (!agentName.test(unit.name) || !agentVersion.test(unit.version))
    throw new Error("Invalid release identity");
  return `${unit.name.replace(/^@/, "").replace("/", "-")}/${unit.version}`;
}
function userAgent(unit: Unit) {
  if (!api) throw new Error("API disabled");
  return formatUserAgent(release(unit));
}
export const getApiPath = api ? apiPath : undefined;
export const getUserAgent = api ? userAgent : undefined;
