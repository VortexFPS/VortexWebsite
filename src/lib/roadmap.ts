import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { GITHUB_API_TIMEOUT, cachedOnServer } from "./github";

const roadmapStatus = z.enum(["done", "in_progress", "planned"]);

const roadmapItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: roadmapStatus,
  area: z.string().optional().default(""),
  repo: z.string().optional().default(""),
  summary: z.string().optional().default(""),
});

const roadmapMilestoneSchema = z.object({
  id: z.string(),
  name: z.string(),
  label: z.string().optional().default(""),
  status: roadmapStatus,
  summary: z.string().optional().default(""),
  items: z.array(roadmapItemSchema),
});

const roadmapSchema = z.object({
  schema: z.literal(1),
  updated: z.string().optional().default(""),
  milestones: z.array(roadmapMilestoneSchema),
});

export type RoadmapStatus = z.infer<typeof roadmapStatus>;
export type RoadmapItem = z.infer<typeof roadmapItemSchema>;
export type RoadmapMilestone = z.infer<typeof roadmapMilestoneSchema>;
export type RoadmapData = z.infer<typeof roadmapSchema>;

const SOURCES = [
  "https://raw.githubusercontent.com/VortexFPS/VortexArena/main/docs/roadmap.json",
  "https://vortexfps.github.io/VortexArena/roadmap.json",
] as const;

// raw.githubusercontent.com does not count against the 60 req/hr GitHub API
// quota, so a 5-minute TTL keeps the page fresh after merges to main.
const TTL = 5 * 60_000;

async function fetchRoadmap(): Promise<RoadmapData | null> {
  let lastError: unknown;
  for (const url of SOURCES) {
    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "vortexfps.org",
        },
        signal: AbortSignal.timeout(GITHUB_API_TIMEOUT),
      });
      if (!res.ok) {
        lastError = new Error(`Roadmap fetch (${url}): HTTP ${res.status}`);
        continue;
      }
      return roadmapSchema.parse(await res.json());
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError ?? new Error("Failed to fetch roadmap data");
}

const roadmap = cachedOnServer(fetchRoadmap, TTL);

// Never throws: on failure it resolves to the last good answer or null.
export const getRoadmap = createServerFn({ method: "GET" }).handler(() =>
  roadmap(),
);

export const roadmapQuery = queryOptions({
  queryKey: ["roadmap"],
  queryFn: () => getRoadmap(),
  staleTime: TTL,
});
