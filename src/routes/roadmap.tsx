import { Crosshairs } from "@/components/home/decor";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { ROADMAP_MD, SITE } from "@/lib/links";
import {
  type RoadmapStatus,
  roadmapQuery,
} from "@/lib/roadmap";
import { cn, linkHover } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

const STATUS_LABEL: Record<RoadmapStatus, string> = {
  done: "Complete",
  in_progress: "In Progress",
  planned: "Planned",
};

const STATUS_FILTERS: ReadonlyArray<{ id: "all" | RoadmapStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "in_progress", label: "In Progress" },
  { id: "planned", label: "Planned" },
  { id: "done", label: "Complete" },
];

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Roadmap — Vortex Arena" },
      {
        name: "description",
        content:
          "Release roadmap for Vortex Arena across Alpha, Beta, and 1.0 milestones, synced from the VortexArena repository.",
      },
      { property: "og:title", content: "Roadmap — Vortex Arena" },
      {
        property: "og:description",
        content:
          "Release milestones for Alpha, Beta, and 1.0, synced automatically from VortexArena.",
      },
      { property: "og:url", content: `${SITE}/roadmap` },
    ],
    links: [{ rel: "canonical", href: `${SITE}/roadmap` }],
  }),
  headers: () => ({
    "Cache-Control": "public, max-age=300",
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(roadmapQuery);
  },
  component: RoadmapPage,
});

function StatusBadge({ status }: { status: RoadmapStatus }) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 whitespace-nowrap border px-2 py-0.5 text-telemetry leading-none font-semibold uppercase",
        status === "in_progress" &&
          "border-primary bg-primary/10 text-primary",
        status === "done" &&
          "border-foreground bg-foreground text-background",
        status === "planned" &&
          "border-border text-muted-foreground",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

function RoadmapPage() {
  const { data } = useQuery(roadmapQuery);
  const [milestoneFilter, setMilestoneFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | RoadmapStatus>("all");

  const milestones = data?.milestones ?? [];

  const visibleMilestones = milestones
    .filter((ms) => milestoneFilter === "all" || ms.id === milestoneFilter)
    .map((ms) => ({
      ...ms,
      items: ms.items.filter(
        (item) => statusFilter === "all" || item.status === statusFilter,
      ),
    }))
    .filter((ms) => ms.items.length > 0);

  return (
    <>
      <SiteHeader />
      <main>
        <section
          aria-labelledby="roadmap-title"
          className="relative overflow-hidden border-b"
        >
          <Crosshairs />
          <div className="mx-auto flex max-w-220 flex-wrap items-end justify-between gap-4 px-4 py-12 md:px-10 md:py-16">
            <div>
              <h1
                id="roadmap-title"
                className="font-display text-display font-extrabold text-balance uppercase"
              >
                Roadmap
              </h1>
              {data?.updated && (
                <p className="mt-3 text-telemetry text-muted-foreground uppercase">
                  Updated {data.updated}
                </p>
              )}
            </div>

            <a
              href={ROADMAP_MD}
              rel="noopener noreferrer"
              target="_blank"
              className={cn(
                linkHover,
                "inline-flex items-center gap-1.5 font-display text-cta font-extrabold uppercase",
              )}
            >
              Full checklists on GitHub
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        </section>

        <div className="mx-auto max-w-220 px-4 py-10 md:px-10 md:py-12">
          {milestones.length === 0 ? (
            <div className="border p-8 text-center text-sm text-muted-foreground">
              Could not load roadmap data right now.{" "}
              <a
                href={ROADMAP_MD}
                rel="noopener noreferrer"
                target="_blank"
                className={cn(linkHover, "underline underline-offset-2")}
              >
                View ROADMAP.md on GitHub
              </a>
              .
            </div>
          ) : (
            <>
              <Table className="mb-8">
                <thead>
                  <tr className="border-b text-left text-telemetry text-muted-foreground uppercase *:border-l">
                    <th className="px-4 py-2.5 font-semibold">Release</th>
                    <th className="px-4 py-2.5 font-semibold">Status</th>
                    <th className="px-4 py-2.5 text-right font-semibold">
                      Features
                    </th>
                  </tr>
                </thead>
                <TableBody>
                  {milestones.map((ms) => (
                    <TableRow key={ms.id} className="relative *:border-l">
                      <TableCell className="px-4 py-2.5 font-semibold">
                        <a
                          href={`#milestone-${ms.id}`}
                          onClick={() => {
                            if (
                              milestoneFilter !== "all" &&
                              milestoneFilter !== ms.id
                            ) {
                              setMilestoneFilter(ms.id);
                            }
                          }}
                          className={cn(linkHover, "after:absolute after:inset-0")}
                        >
                          {ms.name}
                        </a>
                      </TableCell>
                      <TableCell className="px-4 py-2.5">
                        <StatusBadge status={ms.status} />
                      </TableCell>
                      <TableCell className="px-4 py-2.5 text-right text-sm text-muted-foreground tabular-nums">
                        {ms.items.length} features
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Filter by milestone"
                  className="flex flex-wrap gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setMilestoneFilter("all")}
                    className={cn(
                      "cursor-pointer border px-3 py-1.5 text-label font-medium uppercase transition-colors",
                      milestoneFilter === "all"
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                    )}
                  >
                    All
                  </button>
                  {milestones.map((ms) => (
                    <button
                      key={ms.id}
                      type="button"
                      onClick={() => setMilestoneFilter(ms.id)}
                      className={cn(
                        "cursor-pointer border px-3 py-1.5 text-label font-medium uppercase transition-colors",
                        milestoneFilter === ms.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                      )}
                    >
                      {ms.name}
                    </button>
                  ))}
                </div>

                <div
                  role="group"
                  aria-label="Filter by status"
                  className="flex flex-wrap gap-1.5"
                >
                  {STATUS_FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={cn(
                        "cursor-pointer border px-3 py-1.5 text-label font-medium uppercase transition-colors",
                        statusFilter === f.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {visibleMilestones.length === 0 ? (
                <div className="border p-6 text-center text-sm text-muted-foreground">
                  No features match this filter.
                </div>
              ) : (
                <div className="space-y-10">
                  {visibleMilestones.map((ms) => (
                    <section
                      key={ms.id}
                      id={`milestone-${ms.id}`}
                      className="scroll-mt-24"
                    >
                      <div className="mb-3 flex items-center gap-3">
                        <h2 className="font-display text-title font-extrabold uppercase">
                          <span
                            aria-hidden="true"
                            className="text-muted-foreground"
                          >
                            //{" "}
                          </span>
                          {ms.name}
                        </h2>
                        <StatusBadge status={ms.status} />
                      </div>

                      <ul className="divide-y divide-border border">
                        {ms.items.map((item) => (
                          <li
                            key={item.id}
                            id={item.id}
                            className={cn(
                              "flex items-start justify-between gap-4 border-l-2 px-4 py-3",
                              item.status === "in_progress"
                                ? "border-l-primary"
                                : item.status === "done"
                                  ? "border-l-foreground"
                                  : "border-l-transparent",
                            )}
                          >
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-foreground">
                                {item.title}
                              </h3>
                              {item.summary && (
                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                  {item.summary}
                                </p>
                              )}
                            </div>
                            <div className="shrink-0 pt-0.5">
                              <StatusBadge status={item.status} />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
