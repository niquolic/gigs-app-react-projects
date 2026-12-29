import type { LegalDocument, LegalName } from "./documents";
import { IDENTITY, WEB_HOST, type Identity } from "./identity";

const LABELS: Record<keyof Identity, string> = {
  name: "name", status: "legal status", address: "postal address", email: "email address", phone: "phone number", registration: "SIREN number and register", vat: "VAT",
  publicationDirector: "publication director", mediator: "consumer mediator", databaseHost: "database host and country", emailHost: "email provider and country",
};
const known = (key: keyof Identity) => IDENTITY[key] ?? `[[to be completed: ${LABELS[key]}]]`;

const WITHDRAW = "[Withdraw from my subscription (14 days)](/dashboard/subscription/withdraw)";
const CANCEL = "[Cancel my subscription](/dashboard/subscription/cancel)";

export const englishDocuments: Record<LegalName, LegalDocument> = {
  notice: {
    title: "Legal notice",
    description: "Who publishes and who hosts the Showmory website.",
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
        "The Showmory name, the texts and the design of this site cannot be reused without permission. The names of artists and venues belong to their owners.",
        "Ratings and reviews are written by members. To report illegal content, write to the email address above with the page, the content and the reason.",
        "The map of gigs uses the list of cities of [GeoNames](https://www.geonames.org/), adapted for Showmory, under the [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) licence, and the country outlines of Natural Earth, which are in the public domain.",
      ] },
      { title: "Other documents", content: ["Please also read the [terms of use and sale](/en/legal/terms) and the [privacy policy](/en/legal/privacy)."] },
    ],
  },
  terms: {
    title: "Terms of use and sale",
    description: "The rules of the Showmory website and of the Showmory Premium subscription.",
    sections: [
      { title: "1. Who we are", content: [
        `Showmory is published by ${known("name")}, ${known("status")}, ${known("address")}, ${known("registration")}. Contact: ${known("email")}, ${known("phone")}.`,
        "These terms apply to every member. Sections 4 to 10 are about the paid subscription. If the French and English versions differ, the French one applies, unless the law of your country says otherwise.",
      ] },
      { title: "2. The free service", content: [
        "Showmory lets you keep a list of your gigs, see your stats and follow other members. Creating an account is free.",
        "Keep your password secret: you are responsible for what is done with your account. You can delete your account at any time from “My account”.",
      ] },
      { title: "3. What you publish", content: [
        "Your gigs are private, unless you choose to show your profile. Visible ratings and reviews must stay respectful and legal: no insults, threats, personal data about others or advertising.",
        "Illegal content can be removed, and an account that keeps publishing it after a warning can be closed. You are told why, and you can contest it by email.",
      ] },
      { title: "4. The Showmory Premium subscription", content: [
        "Showmory Premium is an online digital service. It gives access to your year in review, to the advanced stats, to the map of your gigs, to the Citrus, Retro, and Blue and coral colour themes, to custom stories, to the printable poster of the gigs of the year, to the “Supporter” badge and to the export of your gigs to an Excel workbook, and it helps fund the project. It works in a recent browser, with an internet connection and a Showmory account.",
        "It is for adults, or for minors with the agreement of their parents.",
      ] },
      { title: "5. Price and payment", content: [
        ["Monthly plan: €1.99 per month (or $1.99 or £1.99)", "Yearly plan: €11.99 per year (or $11.99 or £11.99)"],
        `Prices include all taxes. ${known("vat")}.`,
        "You pay by card on the secure page of Stripe. Before you pay, you see the plan, the price and the currency, and you can go back. Your access opens as soon as the payment is accepted, and a confirmation is sent by email.",
        "As long as you keep the same subscription, its price does not change. A new price only applies to new subscriptions.",
      ] },
      { title: "6. Length and renewal", content: [
        "The subscription lasts one month or one year, depending on the plan. It then renews by itself for the same length, and the price is charged to your card, until you cancel.",
        "If a payment fails, it is tried again for a few days, then the subscription stops.",
        "For the yearly plan, you are told by email between three months and one month before the renewal. Without this reminder, you can end the subscription at any time after the renewal, and the remaining period is refunded.",
      ] },
      { title: "7. Cancelling", content: [
        `You can cancel at any time, free of charge and without a reason: ${CANCEL}. You can also write to ${known("email")}.`,
        "You keep your access until the end of the period you paid for, then nothing more is charged. For example, if you cancel on the 10th and your subscription was due to renew on the 20th, you can use it until the 20th. The current period is not refunded.",
        "Deleting your account stops the subscription at once, without a refund. To enjoy the period you paid for, cancel first and delete your account later.",
      ] },
      { title: "8. Changing your mind: the right to withdraw", content: [
        "You have 14 days after your order to withdraw, without giving a reason. If this period ends on a weekend or a public holiday, it goes on until the next working day.",
        `The easiest way is online: ${WITHDRAW}. You receive a receipt by email at once. You can also send the form below, or any clear statement, to ${known("email")} or to ${known("address")}.`,
        "You ask for your access to start at once. Even so, we refund everything you paid, to the same payment method, at the latest 14 days after your declaration. Your access stops when you withdraw.",
        "Withdrawal form, to copy if you would rather write:",
        [`To ${known("name")}, ${known("address")}, ${known("email")}:`, "I hereby give notice that I withdraw from my contract for the Showmory Premium subscription.", "Ordered on:", "Name of the consumer:", "Address of the consumer:", "Date, and signature if this form is sent on paper:"],
      ] },
      { title: "9. Legal guarantees", content: [
        "Consumers are entitled to the legal guarantee of conformity if a lack of conformity appears at any time while the digital service is supplied. During that time, they only have to show that the defect exists, not when it appeared.",
        "This guarantee includes the updates needed to keep the service in conformity. It gives the right to have the service brought into conformity without undue delay, free of charge and without major inconvenience.",
        "Consumers can get a price reduction, or end the contract and be refunded, if:",
        ["the seller refuses to bring the service into conformity;", "this is delayed without good reason;", "it costs the consumer money;", "it causes them major inconvenience;", "the defect remains after an attempt to fix it."],
        "They have this right at once if the defect is very serious. They cannot end the contract for a minor defect, which the seller has to prove. These rights come from articles L. 224-25-1 to L. 224-25-31 of the French consumer code. A seller who obstructs them in bad faith risks a civil fine of up to 300,000 euros or 10% of average yearly turnover (article L. 242-18-1).",
        "Consumers also have the legal guarantee against hidden defects (articles 1641 to 1649 of the French civil code), for two years from the discovery of the defect.",
        `To use a guarantee, write to ${known("email")}.`,
      ] },
      { title: "10. Complaints and mediation", content: [
        `If something goes wrong, write to ${known("email")} first. If the answer does not suit you, you can contact the consumer mediator free of charge: ${known("mediator")}.`,
      ] },
      { title: "11. Availability and liability", content: [
        "The service can be interrupted by an update or a failure. We restore it as soon as possible. Subscriber or not, you can ask for a free copy of your data, as the Privacy page explains.",
        "Nothing in these terms limits the rights that the law gives to consumers.",
      ] },
      { title: "12. Applicable law and changes", content: [
        "These terms follow French law. If you live in another country, you keep the protection of the mandatory rules of your country. In a dispute, you can go to the court of the place where you live.",
        "If these terms change, the new version is published here with its date. Subscribers are told by email before any important change.",
      ] },
    ],
  },
  privacy: {
    title: "Privacy policy",
    description: "What Showmory knows about you, why, and how to delete it.",
    sections: [
      { title: "Who is responsible for your data", content: [`${known("name")}, ${known("address")}, ${known("email")}. Write to this address with any question about your data.`] },
      { title: "What we keep, and why", content: [
        [
          "Your account: login, email address, password (in a form that cannot be read), language, currency and theme. We need them to provide the service (contract).",
          "Your gigs: dates, artists, venues, prices, ratings and reviews. They make your list and your stats (contract).",
          "Your map of gigs, with Showmory Premium: the home city you choose, if you choose one, and the cities you specify. They are used to place your gigs and to estimate your kilometres (contract). Nobody else sees them, and the map sends nothing to another site. You can remove your home city from the map, or write to us to have it removed if your subscription has ended.",
          "Your profile and the members you follow: they are used in the pages between members (contract). Your profile stays private until you choose to show it. If you subscribe to Showmory Premium, a “Supporter” badge says so on your visible profile; you can hide it in your account. Your prices and your email address are never shown to other members.",
          "Your subscription: plan, price, currency, dates and payment status (contract). Your invoices are kept because the law requires it. Your card number is typed on the page of Stripe: we never see it.",
          "Technical logs of the server, including the IP address: they are used for security and to fix failures (legitimate interest).",
        ],
        "An email address is asked for when you sign up, so that you can recover your account. We sell no data, and the site has no advertising and no audience tracking.",
      ] },
      { title: "Who receives it", content: [
        "Only the providers that the service needs:",
        [
          `${WEB_HOST.name}: hosting of the website, the server and the backups of the database, in Belgium.`,
          `Hosting of the database: ${known("databaseHost")}.`,
          `Sending of emails: ${known("emailHost")}.`,
          "Stripe Payments Europe, Limited (Ireland): payment, only if you subscribe. Read the [privacy policy of Stripe](https://stripe.com/privacy).",
        ],
        "Some of these providers belong to American groups and can process data outside the European Union. These transfers are covered by the standard clauses of the European Commission or by an adequacy decision.",
      ] },
      { title: "For how long", content: [[
        "Account, gigs, ratings, reviews and the cities of your map: until you delete your account. They are then erased at once.",
        "Links sent by email: 24 hours to confirm an address, 30 minutes to change a password.",
        "Invoices and proofs of payment or withdrawal, at Stripe: 10 years, as accounting law requires.",
        "Technical logs: 30 days.",
        "Backups of the database: 40 days at most. What you delete stays in them during that time. They are only used to repair a failure, and a deleted account is erased again if one of them is restored.",
      ]] },
      { title: "Cookies", content: [
        "The site only uses cookies that it needs to work. They do not require consent, and none is used to track you.",
        [
          "showmory_token: keeps you logged in, 30 days.",
          "showmory_device: recognises a browser where you have already logged in, to protect your account, one year.",
          "showmory_language and showmory_theme: keep your language and your theme, one year.",
        ],
        "The payment page of Stripe uses its own cookies.",
      ] },
      { title: "Your rights", content: [
        "You can ask to see your data, correct it, erase it, take it with you, limit its use or object to it. In “My account”, you can already change it and delete your account.",
        `Subscriber or not, you can get a free copy of all your data, including your gigs, in a file that is easy to reuse. Ask for it at ${known("email")}: the Excel export of the subscription is a shortcut, not a condition.`,
        `For anything else, write to ${known("email")}. We answer within one month. You can also complain to the [CNIL](https://www.cnil.fr/en/complaints), the French data protection authority.`,
      ] },
    ],
  },
};
