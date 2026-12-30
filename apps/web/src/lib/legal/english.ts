import type { LegalDocument, LegalName } from "./documents";
import { IDENTITY, WEB_HOST, type Identity } from "./identity";

const LABELS: Record<keyof Identity, string> = {
  name: "name", status: "legal status", address: "postal address", email: "email address", phone: "phone number", registration: "SIREN number and register", vat: "VAT",
  publicationDirector: "publication director", mediator: "consumer mediator", databaseHost: "database host and country", emailHost: "email provider and country",
};
const known = (key: keyof Identity) => IDENTITY[key] ?? `[[to be completed: ${LABELS[key]}]]`;

export const englishDocuments: Record<LegalName, LegalDocument> = {
  notice: {
    title: "Legal notice",
    description: "Information about the publisher and hosting of Showmory.",
    sections: [
      { title: "Publisher", content: [[
        `Name: ${known("name")}`, `Legal status: ${known("status")}`, `Address: ${known("address")}`, `Email: ${known("email")}`, `Phone: ${known("phone")}`,
        `Registration: ${known("registration")}`, `VAT: ${known("vat")}`, `Publication director: ${known("publicationDirector")}`,
      ]] },
      { title: "Hosting", content: [
        `The website and its server are hosted by ${WEB_HOST.name}, ${WEB_HOST.address}, phone ${WEB_HOST.phone}. The servers are in Belgium.`,
        `The database is hosted by ${known("databaseHost")}.`,
      ] },
      { title: "Content", content: [
        "The Showmory name, texts and visual design may not be reused without permission. Artist, venue and other brand names belong to their respective owners.",
        "Ratings and reviews are written by members. To report illegal content, contact the publisher at the email address above and identify the page, content and reason for the report.",
        "The gig map uses the city list from [GeoNames](https://www.geonames.org/), adapted for Showmory under the [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) licence, and country outlines from Natural Earth, which are in the public domain.",
      ] },
      { title: "Other documents", content: ["Please also read the [terms of use](/en/legal/terms) and the [privacy policy](/en/legal/privacy)."] },
    ],
  },
  terms: {
    title: "Terms of use",
    description: "Rules for using the free Showmory service.",
    sections: [
      { title: "1. Publisher and contact", content: [
        `Showmory is published by ${known("name")}, ${known("status")}, ${known("address")}, ${known("registration")}.`,
        `For questions about the service or to report an issue, contact the publisher at ${known("email")}.`,
      ] },
      { title: "2. The service", content: [
        "Showmory is a free online service that lets users keep a record of their gigs, view statistics and, if they choose, share their profile and selected activity with other members.",
        "The service is provided without a guarantee of uninterrupted availability. It may be temporarily unavailable for maintenance, improvements or technical incidents. The publisher will make reasonable efforts to restore it as soon as possible.",
      ] },
      { title: "3. User accounts", content: [
        "You must provide a valid email address and keep your login details confidential. You are responsible for activity on your account and should report any unauthorised use.",
        "You can delete your account from the settings. Deletion removes the associated data, subject to technical backup retention periods and applicable legal obligations.",
      ] },
      { title: "4. Content and community", content: [
        "You are responsible for the information, ratings and reviews you publish. You must not publish unlawful, abusive, threatening, misleading or unsolicited promotional content, or another person's personal data without permission.",
        "Gigs are private by default. If you make your profile public, the information you choose to share may be viewed by other members and visitors.",
        "The publisher may remove manifestly unlawful content and take proportionate action in response to abuse, informing the member concerned where possible.",
      ] },
      { title: "5. Intellectual property", content: [
        "Showmory, its name, visual identity, text and software elements are protected by applicable intellectual property rules. Artist, venue and other brand names belong to their respective owners.",
      ] },
      { title: "6. Personal data", content: [
        "Personal data processing is described in the [privacy policy](/en/legal/privacy), including the data used, purposes, retention periods and user rights.",
      ] },
      { title: "7. Applicable law", content: [
        "These terms are governed by French law, without depriving users residing elsewhere of any mandatory, more protective provisions that apply to them.",
      ] },
    ],
  },
  privacy: {
    title: "Privacy policy",
    description: "Data used by Showmory, why it is used and your rights.",
    sections: [
      { title: "Data controller", content: [
        `${known("name")}, ${known("address")}. For questions about personal data: ${known("email")}.`,
      ] },
      { title: "Data and purposes", content: [[
        "Account: login, email address, hashed password, language, currency and theme. This information is needed to create and manage your account.",
        "Gigs: dates, artists, venues, cities, countries, prices, ratings and reviews entered by the user. This data provides the gig record, statistics and community features selected by the user.",
        "Profile and community: visibility settings, members followed and interactions needed for the activity feed and public profiles.",
        "Technical data: IP address and technical logs needed for security, abuse prevention and troubleshooting.",
        "Service emails: email address and the information strictly needed to confirm an account or reset a password.",
      ]] },
      { title: "Recipients and hosting", content: [
        "Data is accessible only to the publisher and technical providers needed to operate the service:",
        [
          `${WEB_HOST.name}: website and server hosting, with servers located in Belgium.`,
          `Database hosting: ${known("databaseHost")}.`,
          `Service email delivery: ${known("emailHost")}.`,
        ],
        "Providers may process some data from countries outside the European Union. Where applicable, such transfers must be protected by a mechanism recognised by the GDPR.",
        "Showmory does not sell personal data or use targeted advertising.",
      ] },
      { title: "Retention periods", content: [[
        "Account data, gigs, reviews, profile and follow relationships: until account deletion, subject to technical backup retention periods.",
        "Email confirmation links: 24 hours. Password reset links: 30 minutes.",
        "Technical logs: 30 days.",
        "Database backups: no more than 40 days. Deleted data may remain in backups until they expire; backups are used only for technical restoration.",
      ]] },
      { title: "Cookies", content: [
        "Showmory uses only cookies needed for the service and its security: login session, browser recognition to protect the account, and language and theme preferences.",
        "No advertising or audience-tracking cookies are used.",
      ] },
      { title: "Your rights", content: [
        "Under the GDPR, you may request access to your data, correction, erasure, restriction of processing, portability, or object to certain processing where the legal conditions are met.",
        `To exercise your rights, write to ${known("email")}. We will respond within one month, subject to any extension permitted by the GDPR.`,
        "You may also lodge a complaint with the [CNIL](https://www.cnil.fr/en/complaints), the French data protection authority.",
      ] },
    ],
  },
};
