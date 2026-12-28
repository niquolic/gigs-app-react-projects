import { SITE_NAME, SITE_URL } from "../../lib/site";

/** Facts about the page, for search engines only: https://schema.org. */
export default function StructuredData({ data }: { data: Record<string, unknown> }) {
  // "<" could close the script.
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** Lets search engines show "Showmory" as the name of the site, and tells what it is. */
export function SiteData({ description }: { description: string }) {
  const publisher = { "@id": `${SITE_URL}/#organization` };
  return <StructuredData data={{ "@graph": [
    { "@type": "Organization", ...publisher, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/apple-icon.png` },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: ["fr", "en"], publisher },
    { "@type": "WebApplication", "@id": `${SITE_URL}/#app`, name: SITE_NAME, url: `${SITE_URL}/`, description, applicationCategory: "EntertainmentApplication", operatingSystem: "Any", inLanguage: ["fr", "en"], offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" }, publisher },
  ] }} />;
}
