import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

/** The desktop platforms the launcher ships for. */
export const PLATFORMS = ["windows", "linux", "macos"] as const;
export type Platform = (typeof PLATFORMS)[number];

/**
 * The visitor's desktop OS, or null for phones, tablets, ChromeOS and anything
 * unrecognised (none of which can run the launcher).
 *
 * `chPlatform` is the Sec-CH-UA-Platform client hint ("Windows", quoted), which
 * Chromium sends by default over HTTPS and which is less ambiguous than the
 * User-Agent. Otherwise the User-Agent decides. Mobile is checked first because
 * Android's User-Agent says "Linux". iPadOS Safari claims to be a Mac and is
 * not caught: an accepted edge case.
 */
export function parsePlatform(
  ua: string | undefined,
  chPlatform?: string,
): Platform | null {
  const hint = chPlatform?.replaceAll('"', "").trim().toLowerCase();
  if (hint) {
    if (hint === "windows") return "windows";
    if (hint === "macos") return "macos";
    if (hint === "linux") return "linux";
    return null; // Android, Chrome OS, iOS, Unknown
  }
  if (!ua || /Android|iPhone|iPad|iPod|CrOS|Mobile/.test(ua)) return null;
  if (/Windows/.test(ua)) return "windows";
  if (/Macintosh|Mac OS X/.test(ua)) return "macos";
  if (/Linux|X11/.test(ua)) return "linux";
  return null;
}

/**
 * During SSR, read from the request headers, so the right button is in the
 * first HTML. On client-side navigation, read the browser's own User-Agent.
 * The route loader returns the result, so hydration reuses the server's answer
 * rather than recomputing it.
 */
export const getPlatform = createIsomorphicFn()
  .server(() =>
    parsePlatform(
      getRequestHeader("user-agent"),
      getRequestHeader("sec-ch-ua-platform"),
    ),
  )
  .client(() => parsePlatform(navigator.userAgent));
