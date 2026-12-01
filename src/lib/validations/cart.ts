import { z } from "zod";

export const cartItemPayloadSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().min(1).default("Standard"),
  quantity: z.coerce.number().int().min(1).max(999),
});

export const cartSyncSchema = z.object({
  mode: z.enum(["merge", "replace"]).optional().default("merge"),
  items: z.array(cartItemPayloadSchema).default([]),
});
