import type { MetadataRoute } from "next";
import { publicMessages } from "../lib/public-messages";
import { SITE_NAME } from "../lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: publicMessages.fr.site.description,
    lang: "fr",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [{ src: "/icon.svg", type: "image/svg+xml", sizes: "any" }, { src: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  };
}
