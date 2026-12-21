import { useEffect, useRef, useState, type ComponentProps } from "react";

// Giữ nền trống ở khung ngang nếu collection chỉ có ảnh dọc.
const EMPTY_IMAGE =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

type CollectionImageProps = Omit<
  ComponentProps<"img">,
  "src" | "srcSet" | "ref"
> & {
  imgUrl: string | null;
  portraitImgUrl: string | null;
  portraitMedia?: string;
  alt: string;
};

export function CollectionImage({
  imgUrl,
  portraitImgUrl,
  portraitMedia,
  ...imageProps
}: CollectionImageProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [isPortrait, setIsPortrait] = useState(false);
  const measureFrame = !!portraitImgUrl && !portraitMedia;

  // Khung có chiều rộng phụ thuộc phần tử cha cần đo tỷ lệ trên chính ảnh.
  useEffect(() => {
    const image = imageRef.current;
    if (!measureFrame || !image) return;

    const observer = new ResizeObserver(([{ contentRect }]) => {
      const { width, height } = contentRect;
      setIsPortrait(height > 0 && width <= height);
    });
    observer.observe(image);
    return () => observer.disconnect();
  }, [measureFrame]);

  if (!imgUrl && !portraitImgUrl) return null;

  const image = (
    <img ref={imageRef} src={imgUrl || EMPTY_IMAGE} {...imageProps} />
  );

  if (!portraitImgUrl) return image;

  return (
    <picture>
      <source
        media={portraitMedia ?? (isPortrait ? undefined : "not all")}
        srcSet={portraitImgUrl}
      />
      {image}
    </picture>
  );
}
