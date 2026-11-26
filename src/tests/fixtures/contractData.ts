import { mockPrisma } from "../helpers/mockPrisma.js";

const chartData = [
  { date: "Jan", value: 799 },
  { date: "Feb", value: 799.5, extra: { nested: [1, 2, null] } },
];

/**
 * Rows mirror what Prisma returns without `select`: every column, `id` first.
 * The extra `id` fields check that the API exposes only the selected fields.
 */
export const mockContractData = (
  summary: { id: string; todaySalesTotal: number } | null,
) => {
  mockPrisma.bestSellingProduct.findMany.mockResolvedValue([
    { id: "bsp-1", name: "Camera Mark II", sales: 799, profit: 799.5 },
  ]);
  mockPrisma.customerSatisfaction.findMany.mockResolvedValue([
    {
      id: "cs-1",
      brandName: "Brand A",
      customerSatisfaction: 4.5,
      totalSales: 1200,
      numberOfOrders: 30,
    },
  ]);
  const card = {
    title: "Sales",
    metric: "$12,345",
    metricPrev: "$10,000",
    delta: "23.4",
    deltaType: "increase",
    color: "green",
    increased: true,
    changeValue: 23.4,
    changeText: "vs last month",
    chartData,
  };
  mockPrisma.threeSmallCard.findMany.mockResolvedValue([
    { id: "tsc-1", ...card },
    { id: "tsc-2", ...card, increased: false, changeValue: 799 },
  ]);
  mockPrisma.fourSmallCard.findMany.mockResolvedValue([
    { id: "fsc-1", ...card, chartData: [] },
  ]);
  mockPrisma.revenueOverTime.findMany.mockResolvedValue([
    { id: "rot-1", date: "2026-01-01", websiteSales: 799, inStoreSales: 0 },
  ]);
  mockPrisma.revenuePerCountry.findMany.mockResolvedValue([
    { id: "rpc-1", name: "Poland", price: 799.5 },
  ]);
  mockPrisma.weeklyPerformance.findMany.mockResolvedValue([
    { id: "wp-1", name: "Mon", revenue: 799, profit: 799.5 },
  ]);
  mockPrisma.weeklyActivity.findMany.mockResolvedValue([
    {
      id: 1,
      user: "Admin",
      action: "logged in",
      time: "10:00",
      icon: "user",
      color: "blue",
    },
    {
      id: 2,
      user: null,
      action: "system backup",
      time: "11:00",
      icon: "server",
      color: "gray",
    },
  ]);

  mockPrisma.asset.findMany.mockResolvedValue([
    {
      id: "a-1",
      name: "Asset A",
      industry: "Tech",
      sales: 799,
      delta: 5.2,
      deltaType: "increase",
      status: "active",
    },
  ]);
  mockPrisma.revenueTrend.findMany.mockResolvedValue([
    { id: "rt-1", month: "Jan", sales: 799, profit: 799.5 },
  ]);
  mockPrisma.todaySales.findMany.mockResolvedValue([
    { id: "ts-1", hour: "08:00", today: 10, average: 8, yesterday: 7 },
  ]);
  mockPrisma.yearOverview.findMany.mockResolvedValue([
    { id: "yo-1", name: "Jan", phones: 1, laptops: 3, tablets: 2 },
  ]);
  mockPrisma.marketMetrics.findMany.mockResolvedValue([
    { id: "mm-1", metric: "Price", phones: 50, laptops: 70, maxValue: 100 },
  ]);
  mockPrisma.kpi.findMany.mockResolvedValue([
    { id: "k-1", key: "revenue", value: 799, change: -2.5, format: "currency" },
  ]);
  mockPrisma.recentTransaction.findMany.mockResolvedValue([
    {
      id: "rtx-1",
      orderId: "ORD-001",
      product: "Phone",
      category: "Electronics",
      amount: 799.5,
      status: "completed",
    },
  ]);
  mockPrisma.topCustomer.findMany.mockResolvedValue([
    { id: "tc-1", name: "Jane", handle: "@jane", amount: 799, tier: "gold" },
  ]);
  mockPrisma.salesChannel.findMany.mockResolvedValue([
    { id: "sc-1", key: "online", share: 60 },
  ]);
  mockPrisma.analyticsSummary.findFirst.mockResolvedValue(summary);

  mockPrisma.order.findMany.mockResolvedValue([
    {
      id: "o-1",
      orderId: 1001,
      productName: "Laptop",
      user: "John",
      price: 799,
      deliveryType: "Express",
      date: "2026-01-15",
      status: "Delivered",
    },
    {
      id: "o-2",
      orderId: 1002,
      productName: "Tablet",
      user: "Anna",
      price: 799.5,
      deliveryType: "Standard",
      date: "2026-01-16",
      status: "Pending",
    },
  ]);
  mockPrisma.customer.findMany.mockResolvedValue([
    {
      id: "c-1",
      photo: "/user1.png",
      firstName: "John",
      lastName: "Doe",
      city: "Warsaw",
      country: "Poland",
      phone: "+48 123 456 789",
      totalBuys: 12,
    },
  ]);
  mockPrisma.product.findMany.mockResolvedValue([
    {
      id: "p-1",
      productId: "PROD-1",
      name: "Phone",
      price: 799.5,
      type: "Phone",
      image: "/phone.png",
      parameters: [{ title: "Screen", value: "6.1 inch" }],
      metrics: [{ title: "Sales", firstValue: 799, secondValue: 799.5 }],
    },
  ]);
  mockPrisma.event.findMany.mockResolvedValue([
    { id: "e-1", eventId: 1, title: "Team meeting" },
  ]);
  mockPrisma.notification.findMany.mockResolvedValue([
    {
      id: "1",
      title: "New order",
      description: "Order #1001 was placed",
      time: "5 min ago",
      icon: "cart",
      isNew: true,
    },
  ]);
};
