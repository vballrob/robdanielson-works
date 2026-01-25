// src/content/config.ts
import { defineCollection, z } from "astro:content";

const galleries = defineCollection({
  schema: z.object({
    title: z.string(),
    date: z.string(),          // "YYYY-MM-DD"
    cover: z.string(),         // "/galleries/<slug>/cover.jpg"
    images: z.array(z.string()).min(1), // ["/galleries/<slug>/01.jpg", ...]
    location: z.string().optional(),
    caption: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const collections = {
  galleries,
};