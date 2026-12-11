// Fails if the inline brand marks have drifted from the generated assets.
//
// The emblem and wordmark are inlined as React components so they can animate
// and pick up page styles, but their path data must stay identical, in order,
// to the files the Brand Studio generates (public/assets/*.svg). Those files are
// the ones copied in from VortexBranding; the components are copies of them.
//
// Run with `pnpm check:brand`. Node runs this .ts file directly (type stripping).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

const pairs = [
  ["src/components/brand/emblem.tsx", "public/assets/vortex-emblem.svg"],
  ["src/components/brand/wordmark.tsx", "public/assets/vortex-wordmark.svg"],
] as const;

const paths = (file: string) =>
  [...readFileSync(root + file, "utf8").matchAll(/\sd="([^"]+)"/g)].map(
    (m) => m[1],
  );

let failed = false;
for (const [component, asset] of pairs) {
  const got = paths(component);
  const want = paths(asset);
  const firstDiff = want.findIndex((d, i) => d !== got[i]);
  if (got.length !== want.length || firstDiff !== -1) {
    failed = true;
    console.error(
      `✗ ${component} does not match ${asset}: ${got.length} vs ${want.length} paths` +
        (firstDiff === -1 ? "" : `, first difference at path ${firstDiff + 1}`),
    );
  } else {
    console.log(`✓ ${component} matches ${asset} (${want.length} paths)`);
  }
}

if (failed) {
  console.error(
    "\nRegenerate the marks from the Brand Studio; never hand-edit the paths.",
  );
  process.exit(1);
}
