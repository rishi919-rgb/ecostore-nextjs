import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,15}$/, "Please enter a valid phone number"),
  addressLine: z.string().trim().min(5, "Street address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\-\s]{4,10}$/, "Please enter a valid postal/PIN code"),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;

export const orderStatusValues = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const updateOrderStatusSchema = z.object({
  status: z.enum(orderStatusValues),
  note: z.string().trim().max(500, "Reason is too long").optional().default(""),
});
