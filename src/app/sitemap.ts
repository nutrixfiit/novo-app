import type { MetadataRoute } from "next";
import { URL_PUBLICA } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: URL_PUBLICA, changeFrequency: "weekly", priority: 1 }];
}
