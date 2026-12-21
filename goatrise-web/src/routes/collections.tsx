import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";

import { collectionsQueryOptions } from "@/api/collection/query-hooks";
import type { Collection } from "@/api/collection/api";
import { CollectionImage } from "@/components/shared/collection-image";
import { RollText } from "@/components/shared/roll-text";
import { useReveal } from "@/hooks/use-reveal";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { getMessages, useLocalized, useT } from "@/i18n";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/collections")({
  head: ({ match }) => {
    const { locale } = match.context;
    const t = getMessages(locale);
    return seo({
      locale,
      title: t.seo.collections.title,
      description: t.seo.collections.description,
      path: "/collections",
    });
  },
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(collectionsQueryOptions()),
  component: CollectionsPage,
});

function CollectionsPage() {
  const t = useT();
  const { data: collections } = useSuspenseQuery(collectionsQueryOptions());

  // chỉ bộ sưu tập thật (type COLLECTION) đang bật, priority cao lên trước
  const visibleCollections = useMemo(
    () =>
      collections
        .filter(
          (collection) =>
            collection.isActive && collection.type === "COLLECTION"
        )
        .sort((a, b) => b.displayPriority - a.displayPriority),
    [collections]
  );

  return (
    <div className="pb-20 lg:pb-28">
      <h1 className="sr-only">{t.collections.title}</h1>

      {visibleCollections.length === 0 ? (
        <p className="px-5 py-24 text-center text-sm text-muted-foreground">
          {t.collections.empty}
        </p>
      ) : (
        <div data-header-zone className="-mt-12 flex flex-col md:-mt-14">
          {visibleCollections.map((collection, index) => (
            <CollectionRow
              key={collection.id}
              collection={collection}
              isHero={index === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CollectionRow({
  collection,
  isHero,
}: {
  collection: Collection;
  isHero: boolean;
}) {
  const t = useT();
  const l = useLocalized();
  const rowRef = useReveal<HTMLAnchorElement>();
  // ảnh trôi chậm hơn trang khi cuộn, cùng kiểu với ảnh cuối BrandIntro
  const mediaRef = useScrollProgress<HTMLDivElement>();

  return (
    <Link
      ref={rowRef}
      to="/collections/$slug"
      params={{ slug: collection.slug }}
      className="group relative isolate grid overflow-hidden bg-black text-white before:col-start-1 before:row-start-1 before:aspect-[4/5] sm:before:aspect-[3/2] lg:before:aspect-[16/9]"
    >
      <div
        ref={mediaRef}
        data-reveal={isHero ? undefined : ""}
        className="absolute inset-0"
      >
        <CollectionImage
          imgUrl={collection.imgUrl}
          portraitImgUrl={collection.portraitImgUrl}
          portraitMedia="(width < 40rem)"
          alt=""
          loading={isHero ? "eager" : "lazy"}
          fetchPriority={isHero ? "high" : undefined}
          className="absolute inset-0 size-full scale-[1.14] object-cover transition-[scale] duration-700 ease-out group-hover:scale-[1.2]"
          style={{ translate: "0 calc((var(--p, 0.5) - 0.5) * -8%)" }}
        />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/65 to-transparent lg:via-black/45"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/65 to-transparent md:h-32"
      />

      <div className="relative col-start-1 row-start-1 mx-auto flex w-full max-w-3xl flex-col items-center gap-4 self-end px-5 pt-16 pb-8 text-center sm:pb-12 lg:gap-5 lg:pb-16">
        {/* năm lấy từ createdAt (collection chưa có trường year riêng) */}
        <p className="text-base font-bold tracking-[0.14em] text-white/85 tabular-nums lg:text-lg">
          {new Date(collection.createdAt).getFullYear()}
        </p>

        <h2 className="font-logo text-[clamp(2rem,4.5vw,4rem)] leading-[0.9] font-extrabold tracking-[-0.04em] text-balance uppercase">
          {l(collection.title)}
        </h2>

        {l(collection.shortDescription) ? (
          <p className="max-w-xl text-sm leading-relaxed text-pretty text-white/90">
            {l(collection.shortDescription)}
          </p>
        ) : null}

        {/* Cả banner là một link nên nút dùng trạng thái hover và focus của banner. */}
        <span className="mt-2 inline-flex h-11 w-fit items-center gap-3 border border-white/45 px-7 text-[11px] font-bold tracking-[0.18em] uppercase transition-colors duration-300 group-hover:border-white group-hover:bg-white group-hover:text-black group-focus-visible:border-white group-focus-visible:bg-white group-focus-visible:text-black">
          <RollText label={t.collections.view} />
          <ArrowRight
            aria-hidden
            className="size-3.5 transition-transform duration-300 group-hover:translate-x-1"
          />
        </span>
      </div>
    </Link>
  );
}
