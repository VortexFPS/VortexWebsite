import { Separator } from "@/components/ui/separator";
import { DISCORD } from "@/lib/links";
import { Slashes } from "./decor";

const pillars = [
  {
    title: "Playable",
    body: "Darkplaces & QuakeC re-engineered onto Godot & C#.",
  },
  {
    title: "Same feel",
    body: "The DarkPlaces movement code is ported over, it works in the way Xonotic does.",
  },
  {
    title: "Roadmap in progress",
    body: "Spectating, demo replay and ragdolls are still on feature branches. Expect breaking changes between builds.",
  },
];

/**
 * Unofficial system requirements: there is no official spec yet. The baseline
 * is Godot 4's own requirements for an exported Forward+ project (Vulkan /
 * D3D12 / Metal only, no OpenGL fallback), raised for a full FPS with ~1.8 GB
 * of content. Releases ship Windows x86_64, Linux x86_64 and macOS universal
 * only. The launcher keeps each build side by side, hence the extra disk.
 */
const specs = [
  {
    tier: "Minimum",
    rows: [
      ["OS", "Win 10 · Linux 2018+ · macOS 10.15"],
      ["CPU", "x86-64 SSE4.2, 2 cores · Apple M1"],
      ["GPU", "Vulkan 1.0 / D3D12 / Metal · Intel HD 510"],
      ["RAM", "4 GB"],
      ["Disk", "2 GB"],
    ],
  },
  {
    tier: "Recommended",
    rows: [
      ["OS", "Win 10/11 · Linux 2020+ · macOS 13"],
      ["CPU", "4 cores · i5-6600K · Ryzen 5 1600"],
      ["GPU", "Vulkan 1.2 · GTX 1050 · RX 460"],
      ["RAM", "8 GB"],
      ["Disk", "4 GB free, room for updates"],
    ],
  },
] as const;

/**
 * The one light band on the page: raw bone with abyssal-black type, inverting
 * the rest of the site. Pitch on the left, the three pillars in the middle, and
 * a system-requirements terminal on the right.
 */
export function Intro() {
  return (
    <section
      aria-labelledby="intro-title"
      className="bg-raw-bone text-abyssal-black selection:bg-abyssal-black selection:text-raw-bone"
    >
      <div className="grid gap-12 px-4 py-16 md:px-12 lg:grid-cols-12 lg:gap-24 items-center">
        <div className="flex flex-col gap-6 lg:col-span-4">
          <Slashes />
          <h2
            id="intro-title"
            className="font-display text-headline font-extrabold text-balance uppercase"
          >
            Experience
          </h2>
          <h3 className="font-display text-cta-lg font-extrabold uppercase">
            The adrenaline of classic arena shooters
          </h3>
          <p className="max-w-prose text-body-lg text-pretty">
            This is a forked and re-engineered version of Xonotic, built from
            the ground up in Godot and C#. Our goal is to preserve the Xonotic
            legacy with a modern engine and tools, and provide a platform for
            future evolution of the game.
          </p>
        </div>

        <ol className="flex flex-col border-abyssal-black/25 lg:col-span-4">
          {pillars.map((pillar) => (
            <li
              key={pillar.title}
              className="border-b border-abyssal-black/15 py-5 first:pt-0 last:border-0 last:pb-0 justify-items-center"
            >
              <h3 className="font-display text-cta-lg font-extrabold uppercase">
                {pillar.title}
              </h3>
              <p className="mt-2 pl-9 text-sm leading-normal text-center">
                {pillar.body}
              </p>
            </li>
          ))}
        </ol>

        <figure className="self-center border border-line bg-background text-foreground lg:col-span-4">
          <figcaption className="flex items-center gap-3 border-b border-line px-5 py-4 font-display text-cta-lg font-extrabold uppercase">
            <span aria-hidden="true" className="text-primary">
              &gt;_
            </span>
            <Separator
              orientation="vertical"
              className="data-vertical:h-5 data-vertical:self-center"
            />
            System requirements (estimated)
          </figcaption>
          <div className="flex flex-col gap-5 px-5 py-5 text-sm">
            {specs.map((spec) => (
              <section key={spec.tier} aria-label={`${spec.tier} requirements`}>
                <h3 className="mb-2 text-primary uppercase">[{spec.tier}]</h3>
                <dl className="grid grid-cols-[3.5rem_1fr] gap-x-3 gap-y-1">
                  {spec.rows.map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="text-muted-foreground uppercase">
                        {label}
                      </dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
          <div className="px-5 pb-5">
            <div
              aria-hidden="true"
              className="mb-4 w-1/2 border-t border-dashed border-primary/60"
            />
            <p className="flex flex-wrap items-baseline gap-x-2 bg-primary px-3 py-2 text-sm font-bold text-primary-foreground">
              <span>
                Issues running it?{" "}
                <a
                  href={DISCORD}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-primary-foreground"
                >
                  Tell us on Discord.
                </a>
              </span>
            </p>
          </div>
        </figure>
      </div>
    </section>
  );
}
