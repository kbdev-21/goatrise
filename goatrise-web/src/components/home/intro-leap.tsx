import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDown } from "lucide-react";

import {
  BrandWordmark,
  WORDMARK_MODE,
} from "@/components/shared/brand-wordmark";
import { isIntroDone, useIntroScroll } from "@/hooks/use-intro-scroll";
import { useT } from "@/i18n";

const SCROLL_HINT_DELAY_MS = 5000;

/**
 * Màn mở đầu trang chủ: khung được ghim full màn hình (nội dung header ẩn), cuộn
 * dọc đẩy dải chữ trượt ngang. Logo con dê thu nhỏ lại rồi nhảy từng nhịp qua câu
 * chào đang trôi phía sau (mix-blend-difference => đè lên chữ trắng thì hóa đen),
 * nhịp cuối đáp lên chữ GOAT RISE đúng lúc dải dừng (GOAT RISE đứng yên giữa màn
 * hình). Cuộn tiếp thì dê bay vọt ra khỏi màn hình, rồi GOAT RISE thu nhỏ bay lên
 * đúng chỗ logo header trong lúc màn đen mờ dần để lộ `children` (hero) nằm
 * sẵn bên dưới; khung nhả ra thì logo header hiện đúng chỗ đó, trao tay liền mạch.
 */
export function IntroLeap({ children }: { children: ReactNode }) {
  const t = useT();
  const ref = useIntroScroll<HTMLDivElement>();
  const [showScrollHint, setShowScrollHint] = useState(false);

  useEffect(() => {
    if (isIntroDone()) return;

    let atStart = false;
    let hintTimer = 0;

    const syncScrollHint = () => {
      const isAtStart = window.scrollY <= 0 && !isIntroDone();
      if (isAtStart === atStart) return;
      atStart = isAtStart;

      if (atStart) {
        hintTimer = window.setTimeout(() => {
          hintTimer = 0;
          setShowScrollHint(window.scrollY <= 0 && !isIntroDone());
        }, SCROLL_HINT_DELAY_MS);
      } else {
        window.clearTimeout(hintTimer);
        setShowScrollHint(false);
      }
    };

    syncScrollHint();
    window.addEventListener("scroll", syncScrollHint, { passive: true });

    return () => {
      window.clearTimeout(hintTimer);
      window.removeEventListener("scroll", syncScrollHint);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-header-hide
      // quay lại trang chủ (SPA) sau khi đã xem intro: render sẵn bản gập, chỉ còn hero
      data-intro-done={isIntroDone() ? "" : undefined}
      className="intro-section relative -mt-12 bg-black text-white md:-mt-14"
    >
      <div
        data-intro-stage
        className="intro-stage sticky top-0 h-[100svh] overflow-hidden"
      >
        {/* Màn đen che hero; pha cuối mờ dần để lộ hero */}
        <div
          aria-hidden
          className="intro-curtain pointer-events-none absolute inset-0 bg-black"
        />

        {/* intro không có gì để bấm: bỏ bắt chuột để hero bên dưới bấm được */}
        <section
          aria-label={t.home.intro.ariaLabel}
          className="intro-scene pointer-events-none relative size-full"
        >
          <div data-intro-track className="intro-track flex h-full w-max">
            {/* màn đầu chỉ có logo (lớp dê phía trên): tấm trống một màn hình
                để câu chào bắt đầu trôi vào từ mép phải */}
            <div aria-hidden className="w-screen shrink-0" />
            <Greeting />
            <Wordmark />
          </div>

          {/* Dê nằm ngoài dải: đứng gần yên một chỗ, thế giới trôi bên dưới */}
          <img
            src="/goatrise-bg-logo.png"
            alt=""
            aria-hidden
            className="intro-goat pointer-events-none absolute top-1/2 left-1/2 size-(--goat) max-w-none mix-blend-difference invert"
          />

          <div
            role="status"
            className="absolute inset-x-0 bottom-[max(2rem,env(safe-area-inset-bottom))]"
          >
            {showScrollHint && (
              <p className="intro-scroll-hint flex flex-col items-center gap-1 text-center text-[11px] font-semibold tracking-wide text-white uppercase sm:text-xs">
                {t.home.intro.scrollHint}
                <ArrowDown aria-hidden className="size-4" />
              </p>
            )}
          </div>
        </section>

        {/* Hero nằm sẵn dưới màn đen (z-index âm trong khung dính) */}
        <div className="intro-hero absolute inset-0 overflow-hidden">
          <div className="intro-hero-inner size-full">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Greeting() {
  const t = useT();

  return (
    <p
      aria-label={t.home.intro.greetingAriaLabel}
      className="flex shrink-0 items-center gap-[0.3em] px-[8vw] font-logo text-(length:--word) leading-none font-extrabold tracking-[-0.04em] uppercase"
    >
      {t.home.intro.greeting.map((word) => (
        <Letters key={word} word={word} />
      ))}
    </p>
  );
}

/** Tấm cuối dải: dải dừng lại khi tấm này vừa khít màn hình => GOAT RISE đứng yên giữa màn */
function Wordmark() {
  return (
    <div className="flex h-full w-screen shrink-0 items-center justify-center">
      {/* khoảng cách chữ / giữa hai từ nằm trong .intro-wordmark vì chúng đổi
          dần cho khớp logo header lúc bay lên */}
      <h2
        data-intro-wordmark
        aria-label="GOAT RISE"
        className="intro-wordmark flex items-center font-logo text-(length:--word) leading-none font-extrabold uppercase"
      >
        {/* chữ tĩnh, nằm sẵn trên dải (không trồi lên như câu chào). Bản ảnh là
            một khối liền nên gap / letter-spacing của .intro-wordmark không tác động */}
        {WORDMARK_MODE === "image" ? (
          <BrandWordmark />
        ) : (
          <>
            <span aria-hidden>Goat</span>
            <span aria-hidden>Rise</span>
          </>
        )}
      </h2>
    </div>
  );
}

/** Mỗi chữ cái một mặt nạ, trồi lên khi trôi vào màn hình (.intro-letter theo --d) */
function Letters({ word }: { word: string }) {
  return (
    <span aria-hidden className="flex">
      {/* chỉ cắt trục dọc để tracking âm không xén mép chữ */}
      {[...word].map((letter, index) => (
        <span
          key={index}
          data-intro-letter
          className="block overflow-y-clip py-[0.04em]"
        >
          <span className="intro-letter block">{letter}</span>
        </span>
      ))}
    </span>
  );
}
