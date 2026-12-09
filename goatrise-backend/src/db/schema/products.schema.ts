import { bigint, boolean, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { LanguageString } from "../../core/types.js";
import type { ItemAttribute } from "./items.schema.js";

export const products = pgTable.withRLS("products", {
  id: uuid("id").primaryKey(),
  slug: text("slug").notNull().unique(),

  title: jsonb("title").$type<LanguageString>().notNull(),
  shortDescription: jsonb("short_description").$type<LanguageString>().notNull(),
  markdownDescription: jsonb("markdown_description").$type<LanguageString>(),
  imgUrls: jsonb("img_urls").$type<string[]>(),
  thumbnailImgUrls: jsonb("thumbnail_img_urls").$type<string[]>().notNull().default([]),
  sizeImgUrl: text("size_img_url"),
  displayPrice: bigint("display_price", { mode: "number" }),
  comparePrice: bigint("compare_price", { mode: "number" }),

  isActive: boolean("is_active").notNull().default(true),
  requiredAttributes: jsonb("required_attributes").$type<ItemAttribute[]>().notNull(),

  sold: integer("sold").default(0).notNull(),
  displayPriority: integer("display_priority").notNull().default(1),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdateFn(() => new Date()).notNull(),
});

export type ProductDb = typeof products.$inferSelect;