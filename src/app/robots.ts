import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/",
        "/login",
        "/login/",
        "/logout",
        "/logout/",
        "/signup",
        "/signup/",
        "/signout",
        "/signout/",
        "/dashboard",
        "/dashboard/",
        "/cart",
        "/cart/",
        "/book",
        "/book/",
        "/api",
        "/api/",
      ],
    },
    sitemap: "https://aayushxverse.in/sitemap.xml",
  };
}
