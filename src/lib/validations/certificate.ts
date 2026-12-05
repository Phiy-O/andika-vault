import { z } from "zod";
import { safeUrl } from "./url";

export const achievementCategories = [
  "CERTIFICATION",
  "AWARD",
  "COMPETITION",
  "COMMUNITY_OPENSOURCE",
] as const;

const category = z.enum(achievementCategories);

const isVisible = z.boolean();
const sortOrder = z.number().int();

const fields = {
  title: z.string().min(1, "Title is required"),
  issuer: z.string().min(1, "Issuer is required"),
  category,
  issueDate: z.string().datetime().or(z.date()),
  credentialUrl: safeUrl,
  image: safeUrl,
  description: z.string().min(1, "Description is required").max(20_000, "Description is too large"),
  isVisible,
  sortOrder,
};

export const certificateSchema = z.object(fields).extend({
  isVisible: isVisible.default(true),
  sortOrder: sortOrder.default(0),
});

export const certificateUpdateSchema = z.object(fields).partial();
