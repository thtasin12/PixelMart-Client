"use client";

import { useEffect, useRef, useState } from "react";

const HTML_PAGE_EXT_REGEX = /\.(html?|php|aspx?|jsp)$/i;

function getSafeAvatarUrl(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") {
    return "";
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }

  try {
    const parsed = new URL(trimmed);

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }

    if (HTML_PAGE_EXT_REGEX.test(parsed.pathname)) {
      return "";
    }

    return parsed.toString();
  } catch {
    return "";
  }
}

function getCreatorInitials(name: string, storeName?: string): string {
  const source = (storeName?.trim() || name.trim() || "C")
    .split(/\s+/)
    .filter(Boolean);

  if (source.length === 0) {
    return "C";
  }

  if (source.length === 1) {
    return source[0].slice(0, 2).toUpperCase();
  }

  return `${source[0][0]}${source[source.length - 1][0]}`.toUpperCase();
}

export function CreatorAvatar({
  src,
  name,
  storeName,
  size = "md",
}: {
  src?: string | null;
  name: string;
  storeName?: string;
  size?: "md" | "lg";
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const safeSrc = getSafeAvatarUrl(src);
  const showImage = Boolean(safeSrc && failedSrc !== safeSrc);
  const initials = getCreatorInitials(name, storeName);
  const sizeClass =
    size === "lg" ? "h-20 w-20 text-2xl" : "h-12 w-12 text-sm";

  useEffect(() => {
    const img = imgRef.current;
    if (!showImage || !img || !img.complete || img.naturalWidth !== 0) {
      return;
    }

    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setFailedSrc(safeSrc);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [safeSrc, showImage]);

  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-secondary font-bold text-secondary-foreground ${sizeClass}`}
      aria-label={showImage ? undefined : `${storeName || name} avatar`}
    >
      {showImage ? (
        <img
          ref={imgRef}
          src={safeSrc}
          alt={size === "lg" ? storeName || name : ""}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(safeSrc)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}
