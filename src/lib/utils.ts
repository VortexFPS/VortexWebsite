import { createCn } from "cn/config";

// The theme's custom type sizes (styles/app.css). Unregistered, cn reads
// `text-cta-lg` as a colour, so `cn("text-primary-foreground text-cta-lg")`
// silently drops the colour. Keep this list in step with the --text-* tokens.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display",
            "headline",
            "title",
            "cta-lg",
            "cta",
            "body-lg",
            "label",
            "telemetry",
          ],
        },
      ],
    },
  },
});
