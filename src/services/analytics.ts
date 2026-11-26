import { prisma } from "../db.js";
import {
  analyticsSummarySchema,
  assetSchema,
  kpiSchema,
  marketMetricsSchema,
  recentTransactionSchema,
  revenueTrendSchema,
  salesChannelSchema,
  todaySalesSchema,
  topCustomerSchema,
  yearOverviewSchema,
} from "../schemas/analytics.js";
import { toSelect } from "../utils/toSelect.js";

export const getAnalytics = async () => {
  try {
    const [
      assets,
      revenueTrends,
      todaySales,
      yearOverview,
      marketMetrics,
      kpis,
      recentTransactions,
      topCustomers,
      salesChannels,
      summary,
    ] = await Promise.all([
      prisma.asset.findMany({ select: toSelect(assetSchema) }),
      prisma.revenueTrend.findMany({ select: toSelect(revenueTrendSchema) }),
      prisma.todaySales.findMany({ select: toSelect(todaySalesSchema) }),
      prisma.yearOverview.findMany({ select: toSelect(yearOverviewSchema) }),
      prisma.marketMetrics.findMany({ select: toSelect(marketMetricsSchema) }),
      prisma.kpi.findMany({ select: toSelect(kpiSchema) }),
      prisma.recentTransaction.findMany({
        select: toSelect(recentTransactionSchema),
      }),
      prisma.topCustomer.findMany({ select: toSelect(topCustomerSchema) }),
      prisma.salesChannel.findMany({ select: toSelect(salesChannelSchema) }),
      prisma.analyticsSummary.findFirst({
        select: toSelect(analyticsSummarySchema),
      }),
    ]);

    return {
      assets,
      revenueTrends,
      todaySales,
      yearOverview,
      marketMetrics,
      kpis,
      recentTransactions,
      topCustomers,
      salesChannels,
      summary,
    };
  } catch (error) {
    console.error("Failed to load analytics data:", error);
    throw error;
  }
};
