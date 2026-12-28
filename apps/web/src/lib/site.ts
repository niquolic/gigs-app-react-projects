/** Name of the application, as everyone sees it. */
export const SITE_NAME = "Showmory";

/** Public address of the site, chosen when it is built: changing the domain only takes this variable. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
