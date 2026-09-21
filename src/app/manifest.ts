import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aayushxverse - Learn, Build & Ship Better Technology",
    short_name: "AXV",
    description:
      "Practical projects, developer resources, free notes, and tools for students and aspiring developers.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0D0F",
    theme_color: "#0B0D0F",
    icons: [
      {
        src: "/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/favicon-128x128.png",
        sizes: "128x128",
        type: "image/png",
      },
      {
        src: "/favicon-256x256.png",
        sizes: "256x256",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
