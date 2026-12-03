import type { components } from "@/lib/api/schema";

export type AdminStatsRange = "7d" | "30d" | "90d";
export type AdminStatsOverview = components["schemas"]["AdminStatsOverview"];
export type AdminStatsTimeseries = components["schemas"]["AdminStatsTimeseries"];
export type AdminStatsFunnel = components["schemas"]["AdminStatsFunnel"];
