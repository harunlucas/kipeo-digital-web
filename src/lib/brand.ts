/**
 * The approved Kipeo Digital logo colours, for places that can't read the
 * CSS tokens: the generated favicon, apple icon, email logo and share
 * images (Satori), and the inline-styled email templates.
 *
 * On the site itself the logo uses the `--kd-brand-*` tokens in
 * `src/app/globals.css`, which hold the same values. `tests/brand.test.mjs`
 * fails if the two drift apart, so a brand update means changing both, then
 * running `npm run favicon` and bumping `v` in `EMAIL_LOGO_URL`.
 *
 * `light` is for light surfaces, `dark` for dark ones: in each, `mark`
 * colours the whole peak and "Digital", `name` colours "Kipeo".
 */
export const brandColors = {
  light: { mark: "#015a53", name: "#171a1d" },
  dark: { mark: "#2dd4bf", name: "#f7f5ec" },
} as const;

/** The warm-ivory tile behind the peak in the favicon, apple icon and email logo. */
export const brandTile = "#f8f3ea";
