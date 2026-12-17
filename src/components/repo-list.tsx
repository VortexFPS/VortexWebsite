import { ArrowUpRight } from "lucide-react";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { GITHUB } from "@/lib/links";
import { linkHover } from "@/lib/utils";

const repos = [
  {
    name: "VortexArena",
    desc: "Core game client, content & alpha builds",
    tag: "C# / Godot",
  },
  {
    name: "VortexLauncher",
    desc: "Integrity verification & auto-updates",
    tag: "Installer",
  },
  {
    name: "Conductor",
    desc: "Server directory, orchestrator & matchmaking",
    tag: "Services",
  },
  { name: "VortexMaps", desc: "Map sources & build pipeline", tag: "Levels" },
] as const;

// The header's "Source" link lands here.
export function RepoList() {
  return (
    <section
      id="source"
      aria-labelledby="source-title"
      // <main> is block flow, so justify-self does nothing here and a fixed
      // w-360 forced a 1440px-wide section on phones. Fill, cap, centre.
      className="mx-auto w-full max-w-360 px-4 py-12 md:px-12"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
        <h2
          id="source-title"
          className="font-display text-cta-lg font-extrabold uppercase"
        >
          <span aria-hidden="true" className="text-muted-foreground">
            //{" "}
          </span>
          Open source repositories
        </h2>
        <a
          href={GITHUB}
          rel="noopener noreferrer"
          target="_blank"
          className={`${linkHover} flex items-center gap-1 font-display text-cta font-extrabold uppercase`}
        >
          Explore all on GitHub
          <ArrowUpRight aria-hidden="true" className="size-5" />
        </a>
      </div>

      <Table>
        <TableBody>
          {repos.map((repo) => (
            // `relative` + the link's after:inset-0 make the whole row
            // clickable while the link stays the one focusable target.
            <TableRow key={repo.name} className="relative *:border-l">
              <TableCell className="px-3 py-3 font-medium wrap-anywhere whitespace-normal sm:px-4">
                {repo.name}
              </TableCell>
              <TableCell className="hidden px-4 py-3 whitespace-normal sm:table-cell">
                {repo.desc}
              </TableCell>
              <TableCell className="hidden w-48 px-4 py-3 uppercase lg:table-cell">
                {repo.tag}
              </TableCell>
              <TableCell className="w-px px-3 py-3 text-right sm:w-28 sm:px-4">
                <a
                  href={`${GITHUB}/${repo.name}`}
                  rel="noopener noreferrer"
                  target="_blank"
                  aria-label={`${repo.name} source on GitHub`}
                  className="inline-flex items-center gap-1.5 text-primary uppercase after:absolute after:inset-0"
                >
                  Src
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
