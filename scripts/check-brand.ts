// Fails if the inline brand mark has drifted from the generated asset.
//
// The emblem is inlined as a React component so it can animate and pick up
// page styles, but its path data must stay identical, in order, to the file the
// Brand Studio generates (public/assets/vortex-emblem.svg). That file is the one
// copied in from VortexBranding; the component is a copy of it.
//
// Run with `pnpm check:brand`. Node runs this .ts file directly (type stripping).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

const pairs = [
  ["src/components/brand/emblem.tsx", "public/assets/vortex-emblem.svg"],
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
