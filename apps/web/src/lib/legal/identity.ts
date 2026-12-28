/**
 * Who publishes and sells Showmory. The law asks for each of these on the site. What is still null is shown as missing in
 * the legal pages: fill it in before opening the site or taking a real payment (docs/stripe.md, in the backend).
 */
export type Identity = Record<
  | "name" | "status" | "address" | "email" | "phone" | "registration" | "vat" | "publicationDirector"
  | "mediator" | "databaseHost" | "emailHost", string | null>;

export const IDENTITY: Identity = {
  /** First and last name, or name of the company. */
  name: null,
  /** For example "Entrepreneur individuel (EI)". */
  status: null,
  address: null,
  email: null,
  phone: null,
  /** SIREN, and the register it belongs to (RNE, RCS). */
  registration: null,
  /** VAT number, or "TVA non applicable, article 293 B du CGI". */
  vat: "TVA non applicable, article 293 B du CGI",
  publicationDirector: null,
  /** Name, postal address and website of the consumer mediator. */
  mediator: null,
  /** Company that hosts the database, with the country of the server. */
  databaseHost: null,
  /** Company that sends the emails, with its country. */
  emailHost: null,
};

/** The website and the API run on Cloud Run, in Belgium: see README.md in the backend. */
export const WEB_HOST = { name: "Google Cloud EMEA Limited", address: "70 Sir John Rogerson's Quay, Dublin 2, D02 R296, Irlande", phone: "+1 855 466 4638" };
