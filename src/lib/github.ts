// Shared plumbing for the unauthenticated GitHub API calls the server makes.
// No token on purpose: the site needs no secrets. The price is GitHub's limit
// of 60 requests an hour per IP, which every caller here must budget for by
// going through cachedOnServer.

export const GITHUB_API_HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  // GitHub rejects API requests without a User-Agent.
  "User-Agent": "vortexfps.org",
};

export const GITHUB_API_TIMEOUT = 3_000;

// After a failure, wait a minute before asking again rather than retrying (and
// paying the timeout) on every render.
const RETRY_AFTER = 60_000;

/**
 * Wraps `load` so it runs at most once per `ttl`, with concurrent callers
 * sharing one in-flight request. It never rejects: on failure (GitHub down or
 * rate-limited) it logs, keeps serving the last good value (or null) and
 * tries again after a minute.
 *
 * The cache is module state, so it lives as long as the server process and is
 * shared by every request. Call this at module scope, once per resource.
 */
export function cachedOnServer<T>(
  load: () => Promise<T | null>,
  ttl: number,
): () => Promise<T | null> {
  let cached: { value: T | null; expires: number } | undefined;
  let inflight: Promise<T | null> | undefined;

  return () => {
    if (cached && Date.now() < cached.expires)
      return Promise.resolve(cached.value);
    inflight ??= load()
      .then((value) => {
        cached = { value, expires: Date.now() + ttl };
        return value;
      })
      .catch((err: unknown) => {
        console.error(err);
        const value = cached?.value ?? null;
        cached = { value, expires: Date.now() + RETRY_AFTER };
        return value;
      })
      .finally(() => {
        inflight = undefined;
      });
    return inflight;
  };
}

/**
 * True if `href` is an https link on github.com whose path starts with
 * `prefix`. URLs from the API end up in hrefs, so they are untrusted input:
 * anything else (a javascript: URL, another host) would turn a bad API
 * response into script injection or an open redirect. Parsing with URL first
 * resolves any ../ before the prefix is checked.
 */
export function isGitHubUrl(href: string, prefix: string) {
  try {
    const url = new URL(href);
    return (
      url.protocol === "https:" &&
      url.hostname === "github.com" &&
      !url.username &&
      !url.password &&
      url.pathname.startsWith(prefix)
    );
  } catch {
    return false;
  }
}
