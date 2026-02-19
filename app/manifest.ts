import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Deep End",
    short_name: "Deep End",
    description: "A conversation card game experience.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1914",
    theme_color: "#0b1914",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
