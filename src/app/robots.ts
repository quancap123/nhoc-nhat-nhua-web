import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products", "/preorder", "/order-nhat", "/tracking"],
        disallow: ["/admin", "/account", "/api/admin", "/api/auth"],
      },
    ],
  };
}
