import { shots } from "@/components/home/feature-tiles";
import {
  ARENA_LICENCE,
  ARENA_SOURCE,
  DISCORD,
  GITHUB,
  LAUNCHER_DOWNLOAD,
  SITE,
} from "@/lib/links";

/**
 * schema.org JSON-LD for the home page: who makes the game (Organization), the
 * site (WebSite) and the game itself (VideoGame, which inherits the
 * SoftwareApplication fields: OS, category, price, download). The nodes link to
 * each other by @id. Validate changes at https://validator.schema.org.
 */
const ORG = `${SITE}/#organization`;

export const homeStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG,
      name: "VortexFPS",
      url: `${SITE}/`,
      logo: `${SITE}/assets/icon-512.png`,
      sameAs: [GITHUB, DISCORD],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      name: "Vortex Arena",
      url: `${SITE}/`,
      inLanguage: "en",
      publisher: { "@id": ORG },
    },
    {
      "@type": "VideoGame",
      "@id": `${SITE}/#game`,
      name: "Vortex Arena",
      url: `${SITE}/`,
      description:
        "A fast, open-source arena first-person shooter forked from Xonotic and rebuilt on Godot. In alpha.",
      genre: ["Arena shooter", "First-person shooter"],
      gamePlatform: "PC",
      applicationCategory: "GameApplication",
      operatingSystem: "Windows, Linux, macOS",
      downloadUrl: LAUNCHER_DOWNLOAD,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      image: shots.map((shot) => `${SITE}/assets/shots/${shot.name}-1920.webp`),
      license: ARENA_LICENCE,
      sameAs: [ARENA_SOURCE],
      isBasedOn: {
        "@type": "VideoGame",
        name: "Xonotic",
        url: "https://xonotic.org/",
      },
      author: { "@id": ORG },
      publisher: { "@id": ORG },
    },
  ],
};
