import "server-only";

import { prisma } from "@/lib/prisma";

export async function getDashboardMetrics(organizationId: string) {
  const [
    leads,
    opportunities,
    wonOpportunities,
    proposals,
    projects,
    tasks,
    invoices,
    overdueInvoices,
    campaigns,
    metricSnapshots
  ] = await Promise.all([
    prisma.lead.count({
      where: { organizationId, deletedAt: null }
    }),
    prisma.opportunity.findMany({
      where: { organizationId, deletedAt: null },
      select: { amount: true, status: true }
    }),
    prisma.opportunity.findMany({
      where: { organizationId, status: "won", deletedAt: null },
      select: { amount: true }
    }),
    prisma.proposal.count({
      where: { organizationId, status: { in: ["draft", "sent", "negotiation"] } }
    }),
    prisma.project.count({
      where: { organizationId, deletedAt: null, status: { not: "archived" } }
    }),
    prisma.task.count({
      where: { organizationId, deletedAt: null, status: { not: "done" } }
    }),
    prisma.invoice.findMany({
      where: { organizationId },
      select: { amount: true, status: true }
    }),
    prisma.invoice.count({
      where: {
        organizationId,
        status: "overdue"
      }
    }),
    prisma.campaign.count({
      where: { organizationId, status: { in: ["active", "learning"] } }
    }),
    prisma.metricSnapshot.findMany({
      where: { organizationId },
      select: { spend: true, revenue: true, leads: true, clicks: true, impressions: true }
    })
  ]);

  const totalPipeline = opportunities
    .filter((item) => item.status === "open")
    .reduce((sum, item) => sum + item.amount, 0);
  const totalWon = wonOpportunities.reduce((sum, item) => sum + item.amount, 0);
  const totalInvoice = invoices.reduce((sum, item) => sum + item.amount, 0);
  const paidInvoice = invoices
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.amount, 0);
  const adSpend = metricSnapshots.reduce((sum, item) => sum + item.spend, 0);
  const adRevenue = metricSnapshots.reduce((sum, item) => sum + item.revenue, 0);
  const adLeads = metricSnapshots.reduce((sum, item) => sum + item.leads, 0);
  const adClicks = metricSnapshots.reduce((sum, item) => sum + item.clicks, 0);
  const adImpressions = metricSnapshots.reduce((sum, item) => sum + item.impressions, 0);

  const openOpportunities = opportunities.filter((item) => item.status === "open").length;
  const conversionRate = leads > 0 ? wonOpportunities.length / leads : 0;
  const averageTicket = wonOpportunities.length > 0 ? totalWon / wonOpportunities.length : 0;

  return {
    leads,
    openOpportunities,
    totalPipeline,
    totalRevenue: totalWon,
    recurringRevenue: paidInvoice,
    invoiceForecast: totalInvoice,
    conversionRate,
    averageTicket,
    proposals,
    projects,
    tasks,
    overdueInvoices,
    campaigns,
    campaignResults: {
      spend: adSpend,
      revenue: adRevenue,
      leads: adLeads,
      cpc: adClicks > 0 ? adSpend / adClicks : 0,
      cpl: adLeads > 0 ? adSpend / adLeads : 0,
      ctr: adImpressions > 0 ? adClicks / adImpressions : 0,
      roas: adSpend > 0 ? adRevenue / adSpend : 0
    }
  };
}
