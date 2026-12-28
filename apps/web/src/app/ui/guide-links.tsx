import Link from "next/link";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { GUIDE_PATHS, GUIDES, type GuideName } from "../../lib/public-paths";
import { publicMessages } from "../../lib/public-messages";
import { TONES, type Tone } from "../../lib/tones";

const GUIDE_TONES: Record<GuideName, Tone> = { diary: "yellow", stats: "sky", import: "mint", friends: "lavender" };

/** What the application does, with a link to the page that says more. */
export default function GuideLinks({ language, except }: { language: AppLanguage; /** The page being read. */ except?: GuideName }) {
  const { guides } = publicMessages[language];
  return (
    <ul className="grid gap-2.5">
      {GUIDES.filter((name) => name !== except).map((name) => (
        <li className={`relative flex flex-wrap items-baseline gap-x-8 gap-y-2 p-6 hover:opacity-85 sm:p-7 ${TONES[GUIDE_TONES[name]]}`} key={name}>
          <h3 className="type-poster flex-[1_1_280px] text-4xl">{guides[name].name}</h3>
          <div className="flex-[1_1_280px] text-lg leading-snug">
            <p>{guides[name].summary}</p>
            {/* The link covers the whole block. */}
            <Link className="mt-2 inline-flex min-h-11 items-center font-bold underline underline-offset-4 after:absolute after:inset-0" href={GUIDE_PATHS[name][language]}>{guides[name].link}</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
