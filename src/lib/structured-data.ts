import { shots } from "@/components/home/feature-tiles";
import {
  ARENA_LICENCE,
  ARENA_SOURCE,
  DISCORD,
  GITHUB,
  SITE,
} from "@/lib/links";

/**
 * schema.org JSON-LD for the home page: who makes the game (Organization), the
 * site (WebSite) and the game itself (VideoGame, which inherits the
 * SoftwareApplication fields: OS, category, price, download). The nodes link to
 * each other by @id. Validate changes at https://validator.schema.org.
 *
 * `version` is the latest build's tag; it is left out when GitHub could not be
 * reached, rather than guessed.
 */
const ORG = `${SITE}/#organization`;

const images = shots.map(
  (shot) => `${SITE}/assets/shots/${shot.name}-1920.webp`,
);

export const homeStructuredData = (version?: string) => ({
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
      downloadUrl: `${SITE}/downloads`,
      ...(version && { softwareVersion: version }),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      image: images,
      screenshot: images,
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
});
