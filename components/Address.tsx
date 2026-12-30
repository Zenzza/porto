"use client";

import { useSyncExternalStore } from "react";

const stays = () => () => {};

/** Splits where a %E2%80%99 is cut off: everything before it can still be read. */
function split(path: string) {
  for (let end = path.length; end > 0; end--) {
    try {
      return [decodeURI(path.slice(0, end)), path.slice(end)];
    } catch {}
  }
  return ["", path];
}

/** The address that was asked for. The server prepares the error pages before it is known. */
export function Address({ part, unknown }: { part?: "readable" | "broken"; unknown: string }) {
  const path = useSyncExternalStore(
    stays,
    () => location.pathname,
    () => "",
  );
  if (!path) {
    return unknown;
  }
  const [readable, broken] = split(path);
  if (!part) {
    return readable + broken;
  }
  return part === "readable" ? location.host + readable : broken || unknown;
}
