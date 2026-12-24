import { Noto_Serif_Display } from "next/font/google";

/** The tall slanted lettering on the coming soon poster and its section titles. */
export const posterFont = Noto_Serif_Display({
  subsets: ["latin"],
  style: "italic",
  axes: ["wdth"],
  variable: "--font-poster",
  display: "swap",
});
