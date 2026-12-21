import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { hero } from "./placeholder-data";
import type { Collection } from "@/api/collection/api";
import { CollectionImage } from "@/components/shared/collection-image";
import { RollText } from "@/components/shared/roll-text";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { useLocalized, useT } from "@/i18n";
import { cn } from "@/lib/utils";

const SLIDE_INTERVAL_MS = 10_000;

export function Hero({ collections }: { collections: Collection[] }) {
  const t = useT();
  const l = useLocalized();
  const [selection, setSelection] = useState<{ id: string | null } | null>(
    null
  );
  // --p chạy 0 → 1 trong một màn hình cuộn, tính từ lúc hero chạm đỉnh viewport
  const ref = useScrollProgress<HTMLElement>({ start: 0.5, end: 1 });

  const slides = collections.length
    ? collections.map((collection) => ({
        id: collection.id,
        slug: collection.slug,
        title: l(collection.title),
        description: l(collection.shortDescription),
        image: collection.imgUrl ?? hero.image,
        portraitImage: collection.portraitImgUrl,
      }))
    : [
        {
          id: null,
          slug: null,
          title: hero.title,
          description: t.home.hero.fallbackDescription,
          image: hero.image,
          portraitImage: null,
        },
      ];
  const activeIndex = Math.max(
    0,
    slides.findIndex((slide) => slide.id === selection?.id)
  );
  const activeSlide = slides[activeIndex];
  const hasMultipleSlides = slides.length > 1;
  const portraitMedia = hasMultipleSlides
    ? "(width <= 100svh)"
    : "(width <= max(100svh, 34rem))";
  const nextSlideId = slides[(activeIndex + 1) % slides.length].id;

  useEffect(() => {
    const banner = ref.current;
    if (!banner || !hasMultipleSlides) return;

    const intro = banner.closest<HTMLElement>("[data-header-hide]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    const updateTimer = () => {
      const introCoversHero =
        intro &&
        !intro.hasAttribute("data-intro-done") &&
        Number(intro.style.getPropertyValue("--c")) < 1;

      if (
        document.hidden ||
        reducedMotion.matches ||
        introCoversHero ||
        banner.querySelector(":focus-visible")
      ) {
        window.clearTimeout(timer);
        timer = undefined;
        return;
      }

      timer ??= window.setTimeout(() => {
        setSelection({ id: nextSlideId });
      }, SLIDE_INTERVAL_MS);
    };

    const introObserver = new MutationObserver(updateTimer);
    if (intro) {
      introObserver.observe(intro, {
        attributeFilter: ["style", "data-intro-done"],
      });
    }
    document.addEventListener("visibilitychange", updateTimer);
    reducedMotion.addEventListener("change", updateTimer);
    banner.addEventListener("focusin", updateTimer);
    banner.addEventListener("focusout", updateTimer);
    updateTimer();

    return () => {
      window.clearTimeout(timer);
      introObserver.disconnect();
      document.removeEventListener("visibilitychange", updateTimer);
      reducedMotion.removeEventListener("change", updateTimer);
      banner.removeEventListener("focusin", updateTimer);
      banner.removeEventListener("focusout", updateTimer);
    };
  }, [hasMultipleSlides, nextSlideId, ref, selection]);

  // hero nằm trong khung dính của intro (đã tự chui dưới header), không cần -mt
  // nữa; data-header-zone: header trong suốt tới hết hero
  return (
    <section
      ref={ref}
      data-header-zone
      className={cn(
        "relative h-[100svh] w-full overflow-hidden bg-black text-white",
        !hasMultipleSlides && "min-h-[34rem]"
      )}
    >
      {/* Ảnh trôi chậm hơn nội dung khi cuộn */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          transform:
            "translate3d(0, calc(var(--p, 0) * 9%), 0) scale(calc(1 + var(--p, 0) * 0.08))",
        }}
      >
        {slides.map((slide, index) => (
          <CollectionImage
            key={slide.id ?? "fallback"}
            imgUrl={slide.image}
            portraitImgUrl={slide.portraitImage}
            portraitMedia={portraitMedia}
            alt=""
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "low"}
            className={cn(
              "absolute inset-0 size-full object-cover motion-safe:transition-opacity motion-safe:duration-500",
              slide.id === activeSlide.id ? "opacity-100" : "opacity-0"
            )}
          />
        ))}
      </div>
      {/* Tối dần khi cuộn để chữ ở khối kế tiếp không bị ảnh kéo sự chú ý */}
      <div
        aria-hidden
        className="absolute inset-0 bg-black"
        style={{ opacity: "calc(0.2 + var(--p, 0) * 0.45)" }}
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1500px] flex-col justify-end px-5 pt-20 pb-12 lg:px-10 lg:pt-24 lg:pb-16">
        <div aria-live="polite" aria-atomic="true" className="max-w-2xl">
          <h1 className="font-logo text-[clamp(2rem,5vw,3.75rem)] leading-[0.9] font-extrabold tracking-[-0.04em] text-balance uppercase">
            {activeSlide.title}
          </h1>

          {activeSlide.description ? (
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              {activeSlide.description}
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <Link
            to={activeSlide.slug ? "/collections/$slug" : "/products"}
            params={activeSlide.slug ? { slug: activeSlide.slug } : undefined}
            className="group inline-flex h-11 items-center gap-3 border border-white/45 px-7 text-[11px] font-bold tracking-[0.18em] uppercase transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
          >
            <RollText label={t.home.hero.cta} />
            <ArrowRight
              aria-hidden
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>

          {hasMultipleSlides ? (
            <div
              role="group"
              aria-label={t.home.hero.slideNavigation}
              className="-mr-2 flex shrink-0 items-center"
            >
              {slides.map((slide) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={t.home.hero.slideLabel(slide.title)}
                  aria-current={slide.id === activeSlide.id ? true : undefined}
                  onClick={() => setSelection({ id: slide.id })}
                  className="grid h-11 w-6 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 rounded-full",
                      slide.id === activeSlide.id ? "bg-white" : "bg-white/50"
                    )}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
