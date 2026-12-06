import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hanoot Shop",
    short_name: "Hanoot",
    description: "Bangladesh e-commerce storefront",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ea580c",
  };
}
