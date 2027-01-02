import type { MetadataRoute } from "next";
import { URL_PUBLICA } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/app", "/admin", "/api", "/auth", "/assinar"] }, sitemap: `${URL_PUBLICA}/sitemap.xml` };
}
