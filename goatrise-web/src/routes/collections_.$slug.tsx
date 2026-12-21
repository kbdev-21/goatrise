import { useMemo } from "react";
import type { CSSProperties } from "react";
import {
  createFileRoute,
  Link,
  notFound,
  redirect,
} from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import {
  collectionBySlugQueryOptions,
  collectionQueryOptions,
} from "@/api/collection/query-hooks";
import { CollectionImage } from "@/components/shared/collection-image";
import { ProductCard } from "@/components/shared/product-card";
import { Reveal } from "@/components/shared/reveal";
import { localized, useLocalized, useT } from "@/i18n";
import { seo } from "@/lib/seo";

const COLLECTION_ID_PATTERN = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

export const Route = createFileRoute("/collections_/$slug")({
  loader: async ({ context: { queryClient }, params: { slug } }) => {
    try {
      const collection = await queryClient
        .ensureQueryData(collectionBySlugQueryOptions(slug))
        .catch((error: unknown) => {
          // Link cũ vẫn dùng UUID. Ưu tiên slug nếu nó trùng định dạng UUID.
          if (
            COLLECTION_ID_PATTERN.test(slug) &&
            isAxiosError(error) &&
            error.response?.status === 404
          ) {
            return queryClient.ensureQueryData(collectionQueryOptions(slug));
          }
          throw error;
        });
      // bộ sưu tập đã tắt thì coi như không tồn tại
      if (!collection.isActive) {
        throw notFound();
      }
      if (collection.slug !== slug) {
        throw redirect({
          to: "/collections/$slug",
          params: { slug: collection.slug },
          search: true,
          hash: true,
          statusCode: 301,
          replace: true,
        });
      }
      // trả về để head() dựng title / description / ảnh chia sẻ
      return collection;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        throw notFound();
      }
      throw error;
    }
  },
  head: ({ match, loaderData: collection }) =>
    collection
      ? seo({
          locale: match.context.locale,
          title: localized(collection.title, match.context.locale),
          description: localized(
            collection.shortDescription,
            match.context.locale
          ),
          path: `/collections/${encodeURIComponent(collection.slug)}`,
          image: collection.imgUrl,
        })
      : {},
  component: CollectionDetailPage,
});

function CollectionDetailPage() {
  const t = useT();
  const l = useLocalized();
  const { slug } = Route.useParams();
  const { data: collection } = useSuspenseQuery(
    collectionBySlugQueryOptions(slug)
  );

  const products = useMemo(
    () =>
      collection.products
        .filter((product) => product.isActive)
        .sort((a, b) => b.displayPriority - a.displayPriority),
    [collection.products]
  );

  return (
    <>
      {/* Hero: ảnh bộ sưu tập, chữ nằm góc dưới */}
      <section
        data-header-zone
        className="relative -mt-12 h-[70svh] min-h-[28rem] w-full overflow-hidden bg-black text-white md:-mt-14"
      >
        <CollectionImage
          imgUrl={collection.imgUrl}
          portraitImgUrl={collection.portraitImgUrl}
          portraitMedia="(width <= max(70svh, 28rem))"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
        {/* phủ tối từ dưới lên để chữ trắng luôn đọc được */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/65 to-transparent md:h-32"
        />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1500px] flex-col justify-end px-5 pb-12 lg:px-10 lg:pb-16">
          {/* nằm ngay màn đầu nên chạy bằng CSS animation lúc tải trang, không chờ JS */}
          <Link
            to="/collections"
            className="rise-fade w-fit text-[11px] font-bold tracking-[0.18em] text-white/70 uppercase transition-colors hover:text-white"
            style={{ "--rise-delay": "100ms" } as CSSProperties}
          >
            {t.collections.title}
          </Link>
          <h1
            className="rise-fade mt-3 font-logo text-[clamp(2rem,5vw,3.75rem)] leading-[0.9] font-extrabold tracking-[-0.04em] uppercase"
            style={{ "--rise-delay": "200ms" } as CSSProperties}
          >
            {l(collection.title)}
          </h1>
          {l(collection.shortDescription) ? (
            <p
              className="rise-fade mt-4 max-w-md text-sm leading-relaxed text-white/75"
              style={{ "--rise-delay": "300ms" } as CSSProperties}
            >
              {l(collection.shortDescription)}
            </p>
          ) : null}
        </div>
      </section>

      {/* Sản phẩm của bộ sưu tập */}
      <section className="mx-auto max-w-[1500px] px-5 py-16 lg:px-10 lg:py-24">
        <Reveal>
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase tabular-nums opacity-55">
            {t.common.productCount(products.length)}
          </p>
        </Reveal>

        {products.length === 0 ? (
          <Reveal>
            <p className="py-24 text-center text-sm text-muted-foreground">
              {t.collections.noProducts}
            </p>
          </Reveal>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 lg:grid-cols-4">
            {products.map((product, index) => (
              // mỗi thẻ tự quan sát: đổi sang bộ sưu tập khác vẫn cùng route, lưới mới vẫn hiện được
              <Reveal key={product.id} delay={(index % 4) * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
