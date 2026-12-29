import { Link } from "@tanstack/react-router";

import type { Product } from "@/api/product/api";
import { useFormatPrice, useLocalized, useT } from "@/i18n";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const t = useT();
  const l = useLocalized();
  const formatPrice = useFormatPrice();
  const images = product.imgUrls ?? [];
  const thumbnails = product.thumbnailImgUrls ?? [];
  const mainImage = thumbnails[0] ?? images[0];
  const hoverImage =
    thumbnails.length === 0 ? images[1] : thumbnails[1] ?? images[0];
  const activeItems = product.items.filter((item) => item.isActive);
  const isSoldOut =
    activeItems.length > 0 && activeItems.every((item) => item.stock <= 0);

  const price = product.displayPrice ?? product.items[0]?.price ?? null;
  const hasDiscount =
    product.comparePrice !== null && price !== null && product.comparePrice > price;
  const colors = [
    ...new Set(
      [...product.items]
        .sort((a, b) => b.displayPriority - a.displayPriority)
        .map((item) => item.attributeValues.COLOR)
        .filter((color): color is string => Boolean(color))
    ),
  ];

  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className={cn("group block", className)}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
        {mainImage ? (
          <>
            {/* lớp nền: ảnh mặc định của card */}
            <img
              src={mainImage}
              alt={l(product.title)}
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
            />
            {/* lớp trên: ảnh hover, ẩn sẵn, fade hiện lên khi hover */}
            {hoverImage ? (
              <img
                src={hoverImage}
                alt={l(product.title)}
                loading="lazy"
                className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 ease-in-out group-hover:opacity-100"
              />
            ) : null}
          </>
        ) : (
          <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
            {t.common.noImage}
          </div>
        )}
        {isSoldOut && (
          <span className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-white/20 bg-black/55 px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] text-white uppercase backdrop-blur-sm">
            {t.product.outOfStock}
          </span>
        )}
      </div>

      <div className="mt-3 space-y-1.5">
        <h3 className="truncate text-[13px] font-bold tracking-[0.04em] uppercase opacity-80 transition-opacity duration-300 group-hover:opacity-100">
          {l(product.title)}
        </h3>
        <div className="flex items-baseline gap-2 text-sm">
          <span className={price === null ? "text-muted-foreground" : undefined}>
            {price === null ? t.common.contactForPrice : formatPrice(price)}
          </span>
          {hasDiscount ? (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(product.comparePrice!)}
            </span>
          ) : null}
        </div>
        {colors.length > 0 ? (
          <div className="flex items-center gap-1.5 pt-0.5">
            {colors.map((color) => (
              <span
                key={color}
                title={color}
                style={{ backgroundColor: color }}
                className="size-4 rounded-full ring-1 ring-foreground/30 ring-inset"
              />
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
