import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { getDashboardMetrics } from "@/server/dashboard/metrics";

describe("dashboard metrics", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("calculates commercial KPIs from organization-scoped persisted data", async () => {
    const organization = await prisma.organization.findUniqueOrThrow({
      where: { slug: "ecompany" }
    });

    const metrics = await getDashboardMetrics(organization.id);

    expect(metrics.leads).toBe(3);
    expect(metrics.openOpportunities).toBe(3);
    expect(metrics.totalPipeline).toBe(88000);
    expect(metrics.totalRevenue).toBe(144000);
    expect(metrics.recurringRevenue).toBe(12000);
    expect(metrics.conversionRate).toBeCloseTo(1 / 3, 5);
    expect(metrics.campaignResults.roas).toBeCloseTo(7.4, 5);
  });

  it("returns zeroed metrics for an organization without records", async () => {
    const metrics = await getDashboardMetrics("org_without_access");

    expect(metrics.leads).toBe(0);
    expect(metrics.totalRevenue).toBe(0);
    expect(metrics.totalPipeline).toBe(0);
    expect(metrics.campaignResults.roas).toBe(0);
  });
});
