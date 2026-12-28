import type { AppLanguage } from "@gigs/shared/api/contracts";
import { localizedPath } from "../../lib/public-paths";
import { TONES } from "../../lib/tones";
import { ButtonLink } from "./button";
import Container from "./container";

/** Last words of a page for visitors. */
export default function SignUpBanner({ title, action, language }: { title: string; action: string; language: AppLanguage }) {
  return (
    <section className={TONES.yellow}>
      <Container className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-14">
        <h2 className="type-title flex-[1_1_300px] text-balance text-[2.1rem] sm:text-5xl">{title}</h2>
        <ButtonLink size="large" href={localizedPath("/register", language)}>{action}</ButtonLink>
      </Container>
    </section>
  );
}
