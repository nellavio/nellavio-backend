import { z } from "zod";

export const orderSchema = z.object({
  orderId: z.int(),
  productName: z.string(),
  user: z.string(),
  price: z.number(),
  deliveryType: z.string(),
  date: z.string(),
  status: z.string(),
});

export const customerSchema = z.object({
  photo: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  city: z.string(),
  country: z.string(),
  phone: z.string(),
  totalBuys: z.int(),
});

export const productSchema = z.object({
  productId: z.string(),
  name: z.string(),
  price: z.number(),
  type: z.string(),
  image: z.string(),
  parameters: z.unknown(),
  metrics: z.unknown(),
});

export const eventSchema = z.object({
  eventId: z.int(),
  title: z.string(),
});

export const notificationSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  time: z.string(),
  icon: z.string(),
  isNew: z.boolean(),
});
