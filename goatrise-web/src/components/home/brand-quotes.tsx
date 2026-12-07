import { Fragment } from "react";
import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";

import introImg from "@/assets/goatrise-introduce.webp";
import { RollText } from "@/components/shared/roll-text";
import { useReveal } from "@/hooks/use-reveal";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { useT } from "@/i18n";

export function BrandQuotes() {
  const t = useT();
  // mỗi từ một span để sáng dần lần lượt theo cuộn
  const words = t.home.brandIntro.manifesto.split(" ");

  // chữ sáng dần theo tiến độ cuộn; tắt hiệu ứng thì sáng hết ngay
  const textRef = useScrollProgress<HTMLDivElement>({
    start: 0.2,
    end: 0.62,
    reducedValue: 1,
  });
  const introRef = useReveal<HTMLDivElement>();

  return (
    <section>
      <div className="border-y border-border bg-background text-foreground">
        <div
          ref={introRef}
          className="mx-auto grid max-w-[1500px] items-center gap-8 px-5 py-12 sm:gap-12 sm:py-16 md:grid-cols-2 lg:gap-20 lg:px-10 lg:py-20"
        >
          <div className="@container min-w-0 max-w-xl">
            <p
              data-reveal
              className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground"
            >
              {t.home.brandIntro.eyebrow}
            </p>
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
          <div data-reveal className="group overflow-hidden [--reveal-y:0px]">
            <img
              src={introImg}
              alt=""
              loading="lazy"
              className="aspect-[5/4] w-full bg-muted object-cover object-[center_65%] motion-safe:[clip-path:inset(0_35%_0_0)] motion-safe:transition-[clip-path] motion-safe:duration-1000 motion-safe:ease-(--ease-smooth) motion-safe:group-data-[inview=true]:[clip-path:inset(0)]"
            />
          </div>
        </div>
      </div>
      <div
        ref={textRef}
        className="mx-auto max-w-[1500px] px-5 py-24 lg:px-10 lg:py-36"
      >
        <p
          className="mx-auto max-w-4xl text-center text-[clamp(1.25rem,3.2vw,2.5rem)] leading-[1.3] font-extrabold tracking-[-0.02em]"
          style={{ "--n": words.length } as CSSProperties}
        >
          {words.map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              <span
                className="manifesto-word"
                style={{ "--i": index } as CSSProperties}
              >
                {word}
              </span>{" "}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
