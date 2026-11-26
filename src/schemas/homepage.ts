import { z } from "zod";

export const bestSellingProductSchema = z.object({
  name: z.string(),
  sales: z.number(),
  profit: z.number(),
});

export const customerSatisfactionSchema = z.object({
  brandName: z.string(),
  customerSatisfaction: z.number(),
  totalSales: z.int(),
  numberOfOrders: z.int(),
});

export const smallCardSchema = z.object({
  title: z.string(),
  metric: z.string(),
  metricPrev: z.string(),
  delta: z.string(),
  deltaType: z.string(),
  color: z.string(),
  increased: z.boolean(),
  changeValue: z.number(),
  changeText: z.string(),
  chartData: z.unknown(),
});

export const revenueOverTimeSchema = z.object({
  date: z.string(),
  websiteSales: z.int(),
  inStoreSales: z.int(),
});

export const revenuePerCountrySchema = z.object({
  name: z.string(),
  price: z.number(),
});

export const weeklyPerformanceSchema = z.object({
  name: z.string(),
  revenue: z.number(),
  profit: z.number(),
});

export const weeklyActivitySchema = z.object({
  id: z.int(),
  user: z.string().nullable(),
  action: z.string(),
  time: z.string(),
  icon: z.string(),
  color: z.string(),
});

export const homepageSchema = z.object({
  bestSellingProducts: z.array(bestSellingProductSchema),
  customerSatisfaction: z.array(customerSatisfactionSchema),
  threeSmallCards: z.array(smallCardSchema),
  fourSmallCards: z.array(smallCardSchema),
  revenueOverTime: z.array(revenueOverTimeSchema),
  revenuePerCountry: z.array(revenuePerCountrySchema),
  weeklyPerformance: z.array(weeklyPerformanceSchema),
  weeklyActivities: z.array(weeklyActivitySchema),
});
