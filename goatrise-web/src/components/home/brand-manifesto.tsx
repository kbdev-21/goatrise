import { Fragment } from "react";
import type { CSSProperties } from "react";

import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { useT } from "@/i18n";

export function BrandManifesto() {
  const t = useT();
  // mỗi từ một span để sáng dần lần lượt theo cuộn
  const words = t.home.brandIntro.manifesto.split(" ");

  // 0.5 là lúc tâm section (cũng là tâm đoạn chữ) chạm giữa viewport.
  const textRef = useScrollProgress<HTMLElement>({
    start: 0.2,
    end: 0.5,
    finishByPageEnd: true,
    reducedValue: 1,
  });

  return (
    <section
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
    </section>
  );
}
