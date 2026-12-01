import { z } from "zod";

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(150, "Product name is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description is too long"),
  price: z.coerce
    .number()
    .positive("Price must be greater than 0")
    .max(1000000, "Price is too high"),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required"),
  subCategory: z.string().trim().min(2, "Subcategory is required"),
  brand: z.string().trim().min(1, "Brand is required"),
  imagesText: z
    .string()
    .trim()
    .min(1, "At least one image URL is required"),
  variantsText: z.string().trim().optional().default("Standard"),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export const productApiSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required"),
  subCategory: z.string().trim().min(2, "Subcategory is required"),
  brand: z.string().trim().min(1, "Brand is required"),
  images: z
    .array(z.string().trim().url("Each image must be a valid URL"))
    .min(1, "At least one image URL is required"),
  variants: z.array(z.string().trim().min(1)).optional().default(["Standard"]),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export function parseCsvOrLines(text: string): string[] {
  return text
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
