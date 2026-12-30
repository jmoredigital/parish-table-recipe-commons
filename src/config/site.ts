/**
 * Site-wide settings for the Holy Trinity Parish Cookbook.
 * Change the words here; nothing else needs editing.
 */
export const site = {
  /** The parish, shown under the logo on the cover. */
  parishName: "Holy Trinity Parish",

  /**
   * The parish's full name and address, as confirmed by the parish. Shown quietly in the footer,
   * as a small line under the title on the cover, and in the home page's details for search engines.
   */
  parishFullName: "Holy Trinity Anglican Parish",
  address: { street: "263 Spring Street", city: "Hillsdale", state: "Michigan" },
  /** Set to false to hide the small name-and-address line under the title on the cover. */
  showParishLineOnCover: true,

  /** The book title, shown on the cover, in the header, the footer and every page title. */
  title: "Holy Trinity Parish Cookbook",

  /**
   * PLACEHOLDER — to be replaced by Lilli.
   * The welcome paragraph on the cover. When the real text is in, set `welcomeIsPlaceholder` to false
   * and the small "placeholder" note under it disappears.
   */
  welcome:
    "Welcome to our parish cookbook — recipes shared by the women of Holy Trinity Parish, from our kitchens to yours.",
  welcomeIsPlaceholder: true,

  /**
   * The parish logo. Drop the file into the `public` folder as logo.svg or logo.png, then put its
   * file name here: "logo.svg". While this is null the cover shows a slot that says "Parish logo goes here".
   */
  logo: "logo.png" as string | null,

  /** One line for search engines and link previews. */
  description:
    "Recipes shared by the women of Holy Trinity Parish — browse by category or contributor, resize any recipe and cook it step by step.",

  /** Name on the copyright line in the footer. */
  copyrightName: "Holy Trinity Parish",

  /** Set to true to ask search engines not to list the site. */
  noindex: false,

  /**
   * The full public address without the sub-path, e.g. "https://holytrinity.github.io".
   * The GitHub workflow fills this in automatically (VITE_SITE_URL); it is used for the sitemap and link previews.
   */
  siteUrl: (import.meta.env.VITE_SITE_URL ?? "").replace(/\/+$/, ""),

  /** How many recipes the "Recently added" row shows. */
  recentCount: 6,

  /** Site credit in the footer. */
  credit: { label: "Designed by More Digital LLC", url: "https://moredigitalai.com" },
};

/** "Holy Trinity Anglican Parish · 263 Spring Street, Hillsdale, Michigan" */
export const parishLine = `${site.parishFullName} · ${site.address.street}, ${site.address.city}, ${site.address.state}`;
