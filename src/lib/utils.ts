import { createCn } from "cn/config";

/** Text that lights up acid on hover and keyboard focus. */
export const linkHover =
  "transition-colors duration-80 ease-linear hover:text-primary focus-visible:text-primary";
/** An inline text link: linkHover plus an underline on hover. */
export const textLink = `${linkHover} underline-offset-4 hover:underline`;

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
