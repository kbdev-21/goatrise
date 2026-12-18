import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";

import { RollText } from "@/components/shared/roll-text";
import { useReveal } from "@/hooks/use-reveal";
import { useT } from "@/i18n";

export function BrandIntro() {
  const t = useT();
  const introRef = useReveal<HTMLDivElement>();

  return (
    <section className="border-y border-border bg-background text-foreground">
      <div ref={introRef} className="px-5 py-12 sm:py-16 lg:px-10 lg:py-20">
        <div className="@container mx-auto max-w-xl text-center">
          <img
            data-reveal
            src="/goatrise-bg-logo.png"
            alt=""
            width={128}
            height={64}
            loading="lazy"
            className="mx-auto h-12 w-24 object-cover mix-blend-multiply sm:h-16 sm:w-32 dark:mix-blend-screen dark:invert"
          />
          <h2
            data-reveal
            style={{ "--reveal-delay": "120ms" } as CSSProperties}
            className="mt-5 font-logo text-[min(2rem,5.2cqw)] leading-none font-bold tracking-tight whitespace-nowrap uppercase"
          >
            {t.home.brandIntro.tagline.join(" ")}
          </h2>
          <div
            data-reveal
            style={{ "--reveal-delay": "240ms" } as CSSProperties}
            className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground"
          >
            {t.home.brandIntro.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div
            data-reveal
            style={{ "--reveal-delay": "360ms" } as CSSProperties}
            className="mt-7"
          >
            <Link
              to="/about"
              className="group inline-flex h-11 items-center border border-foreground px-7 text-[11px] font-bold tracking-[0.18em] uppercase transition-colors duration-300 hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              <RollText label={t.home.brandIntro.about} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
