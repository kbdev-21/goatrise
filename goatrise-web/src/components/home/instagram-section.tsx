import { ArrowUpRight } from "lucide-react";
import { FaInstagram } from "react-icons/fa6";

import rooftopImg from "@/assets/instagram/kangoru.jpg";
import basketballImg from "@/assets/instagram/basketball.jpg";
import tennisGirlImg from "@/assets/instagram/tennis-girl.jpg";
import courtImg from "@/assets/instagram/tennis.jpg";
import tennisGirlSecondImg from "@/assets/instagram/tennis-girl-2.jpg";
import tennisServeImg from "@/assets/instagram/tennis-goatrise.jpg";
import thanksGoatImg from "@/assets/instagram/thanksgoat.jpg";
import { RollText } from "@/components/shared/roll-text";
import { INSTAGRAM_URL } from "@/constant/social";
import { useReveal } from "@/hooks/use-reveal";
import { useT } from "@/i18n";

const POST_IMAGES = [
  rooftopImg,
  basketballImg,
  tennisGirlImg,
  courtImg,
  tennisGirlSecondImg,
  tennisServeImg,
  thanksGoatImg,
];

export function InstagramSection() {
  const { home } = useT();
  const t = home.instagram;
  const revealRef = useReveal<HTMLElement>();

  return (
    <section
      ref={revealRef}
      aria-labelledby="instagram-title"
      className="instagram-section border-t border-border py-12 sm:py-16 lg:py-20"
    >
      <div
        data-reveal
        className="mx-auto flex max-w-[1500px] flex-col items-start gap-6 px-5 pb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10 lg:px-10 lg:pb-12"
      >
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-muted-foreground uppercase">
            Instagram · @goatrise.vn
          </p>
          <h2
            id="instagram-title"
            className="mt-4 font-logo text-[clamp(2rem,4.5vw,4rem)] leading-none font-extrabold tracking-[-0.04em] uppercase"
          >
            {t.title}
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
            {t.description}
          </p>
        </div>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.followAriaLabel}
          className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-3 border border-foreground px-7 py-3 text-[11px] font-bold tracking-[0.14em] uppercase transition-colors duration-300 hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          <FaInstagram aria-hidden className="size-4" />
          <RollText label={t.follow} />
          <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.5} />
        </a>
      </div>

      <div data-reveal>
        <div className="instagram-window">
          <div className="instagram-track">
            {/* Each group spans at least a viewport; identical copies make the loop seamless. */}
            {[0, 1].map((group) => (
              <div
                key={group}
                className="instagram-group"
                aria-hidden={group === 1 ? true : undefined}
              >
                {POST_IMAGES.map((src, index) => {
                  const isCopy = group === 1;
                  return (
                    <a
                      key={`${src}-${index}`}
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isCopy ? -1 : undefined}
                      aria-hidden={isCopy ? true : undefined}
                      aria-label={
                        isCopy ? undefined : t.postAriaLabel(index + 1)
                      }
                      data-copy={isCopy ? true : undefined}
                      className="instagram-post group relative block shrink-0 overflow-hidden bg-muted focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-foreground"
                    >
                      <img
                        src={src}
                        alt={isCopy ? "" : t.imageAlts[index]}
                        width={800}
                        height={1000}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    </a>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
