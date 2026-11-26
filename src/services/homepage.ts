import { prisma } from "../db.js";
import {
  bestSellingProductSchema,
  customerSatisfactionSchema,
  revenueOverTimeSchema,
  revenuePerCountrySchema,
  smallCardSchema,
  weeklyActivitySchema,
  weeklyPerformanceSchema,
} from "../schemas/homepage.js";
import { toSelect } from "../utils/toSelect.js";

export const getHomepage = async () => {
  const [
    bestSellingProducts,
    customerSatisfaction,
    threeSmallCards,
    fourSmallCards,
    revenueOverTime,
    revenuePerCountry,
    weeklyPerformance,
    weeklyActivities,
  ] = await Promise.all([
    prisma.bestSellingProduct.findMany({
      select: toSelect(bestSellingProductSchema),
    }),
    prisma.customerSatisfaction.findMany({
      select: toSelect(customerSatisfactionSchema),
    }),
    prisma.threeSmallCard.findMany({ select: toSelect(smallCardSchema) }),
    prisma.fourSmallCard.findMany({ select: toSelect(smallCardSchema) }),
    prisma.revenueOverTime.findMany({
      select: toSelect(revenueOverTimeSchema),
    }),
    prisma.revenuePerCountry.findMany({
      select: toSelect(revenuePerCountrySchema),
    }),
    prisma.weeklyPerformance.findMany({
      select: toSelect(weeklyPerformanceSchema),
    }),
    prisma.weeklyActivity.findMany({ select: toSelect(weeklyActivitySchema) }),
  ]);

  return {
    bestSellingProducts,
    customerSatisfaction,
    threeSmallCards,
    fourSmallCards,
    revenueOverTime,
    revenuePerCountry,
    weeklyPerformance,
    weeklyActivities,
  };
};
