import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Deep End Lite",
    short_name: "Deep End",
    description: "A conversation card game experience.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      {
        src: "/public/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/public/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
