import type { MetadataRoute } from "next";
import { routes } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

const PRIVATE_PATHS = [
  routes.admin,
  routes.dashboard,
  "/company/",
  routes.profile,
  routes.myApplications,
  routes.bookmarks,
  routes.publications,
  routes.board,
  routes.invitations,
  routes.setPassword,
  routes.verifyEmail,
  routes.resetPassword,
  "/google/",
  "/api/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
  };
}
