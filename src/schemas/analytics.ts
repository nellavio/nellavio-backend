import { z } from "zod";

export const assetSchema = z.object({
  name: z.string(),
  industry: z.string(),
  sales: z.int(),
  delta: z.number(),
  deltaType: z.string(),
  status: z.string(),
});

export const revenueTrendSchema = z.object({
  month: z.string(),
  sales: z.number(),
  profit: z.number(),
});

export const todaySalesSchema = z.object({
  hour: z.string(),
  today: z.int(),
  average: z.int(),
  yesterday: z.int(),
});

export const yearOverviewSchema = z.object({
  name: z.string(),
  phones: z.int(),
  tablets: z.int(),
  laptops: z.int(),
});

export const marketMetricsSchema = z.object({
  metric: z.string(),
  phones: z.int(),
  laptops: z.int(),
  maxValue: z.int(),
});

export const kpiSchema = z.object({
  key: z.string(),
  value: z.number(),
  change: z.number(),
  format: z.string(),
});

export const recentTransactionSchema = z.object({
  orderId: z.string(),
  product: z.string(),
  category: z.string(),
  amount: z.number(),
  status: z.string(),
});

export const topCustomerSchema = z.object({
  name: z.string(),
  handle: z.string(),
  amount: z.number(),
  tier: z.string(),
});

export const salesChannelSchema = z.object({
  key: z.string(),
  share: z.int(),
});

export const analyticsSummarySchema = z.object({
  todaySalesTotal: z.number(),
});

export const analyticsSchema = z.object({
  assets: z.array(assetSchema),
  revenueTrends: z.array(revenueTrendSchema),
  todaySales: z.array(todaySalesSchema),
  yearOverview: z.array(yearOverviewSchema),
  marketMetrics: z.array(marketMetricsSchema),
  kpis: z.array(kpiSchema),
  recentTransactions: z.array(recentTransactionSchema),
  topCustomers: z.array(topCustomerSchema),
  salesChannels: z.array(salesChannelSchema),
  summary: analyticsSummarySchema.nullable(),
});
