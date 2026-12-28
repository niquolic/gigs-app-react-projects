import "server-only";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { englishDocuments } from "./english";
import { frenchDocuments } from "./french";

/** Text with two marks: [label](address) is a link, and [[text]] is an information that is still missing. */
export type LegalText = string;
export type LegalSection = { title: string; /** An array is a list. */ content: (LegalText | LegalText[])[] };
export type LegalDocument = { title: string; description: string; sections: LegalSection[] };

export const LEGAL_DOCUMENTS = ["notice", "terms", "privacy"] as const;
export type LegalName = (typeof LEGAL_DOCUMENTS)[number];

/** Change it with the texts. */
export const LEGAL_UPDATED = "2026-12-28";

export const isLegalName = (value: string): value is LegalName => LEGAL_DOCUMENTS.includes(value as LegalName);

const DOCUMENTS: Record<AppLanguage, Record<LegalName, LegalDocument>> = { fr: frenchDocuments, en: englishDocuments };

export const legalDocument = (name: LegalName, language: AppLanguage) => DOCUMENTS[language][name];
