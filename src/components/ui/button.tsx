import { cva } from "class-variance-authority";

// The Acid Monolith buttons, put on links (<a>, <Link>) as often as on
// <button>. Square, flat, no lift: hover is an instant 80ms colour swap. Focus
// is the site's solid acid outline (styles/app.css), offset off the button so
// it doesn't vanish into the acid fill.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding whitespace-nowrap transition-colors duration-80 ease-linear select-none focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        acid: "bg-primary text-primary-foreground hover:bg-secondary hover:text-secondary-foreground",
        // Solid bone, the white counterpart of `acid`; inverts to an outline
        // on hover, the way `bone` fills in.
        "bone-solid":
          "border-foreground bg-foreground text-background hover:bg-background hover:text-foreground",
        bone: "border-foreground bg-background text-foreground hover:bg-foreground hover:text-background",
      },
      size: {
        "icon-lg": "size-9",
        // Condensed display type. `cta` is the header's compact one, `xl` the
        // hero's; below sm, xl drops to cta's type and padding so "Download
        // VortexLauncher" fits a 320px screen.
        cta: "h-auto gap-2 px-6 py-4 font-display text-cta font-extrabold uppercase",
        // The big call-to-action cards: icon, title and a line of small print,
        // stacked and centred. The small print opts back into body type with
        // its own classes.
        tile: "h-auto min-h-52 flex-col gap-3 px-8 py-10 text-center font-display text-title font-extrabold whitespace-normal uppercase [&_svg:not([class*='size-'])]:size-10",
        xl: "h-auto gap-3 px-5 py-4 font-display text-cta font-extrabold uppercase sm:gap-4 sm:px-8 sm:text-cta-lg [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "acid",
      size: "cta",
    },
  },
);

export { buttonVariants };
