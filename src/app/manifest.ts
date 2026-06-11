import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PEI Scheduler Pro",
    short_name: "PEI Scheduler",
    description: "Geração automática de horários escolares para o programa PEI",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#fbfaf6",
    theme_color: "#252b42",
    icons: [
      { src: "/icon", sizes: "192x192", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
