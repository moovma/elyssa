/**
 * Elyssa projects are HIDDEN until launch (owner decision, 14 Dec 2026). Flip to true to launch: it also turns on
 * the links to them (navbar, home "I want to learn" card, /elyssa after the quick start). Then remove the header
 * block in next.config.mjs and add the pages to the sitemap and public/llms.txt.
 * Kept in its own file so client components (Navbar) can read it.
 */
export const PROJECTS_PUBLIC = false;
