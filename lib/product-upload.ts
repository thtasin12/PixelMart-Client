export const MAX_PRODUCT_FILE_SIZE_BYTES = 250 * 1024 * 1024;
export const MAX_PRODUCT_FILE_SIZE_MB = 250;
export const MAX_PREVIEW_IMAGES = 8;

export const ALLOWED_PRODUCT_TYPES: Record<string, string> = {
  zip: "application/zip",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
};

export const ALLOWED_PRODUCT_EXTENSIONS = Object.keys(ALLOWED_PRODUCT_TYPES);
export const ALLOWED_PRODUCT_ACCEPT = ALLOWED_PRODUCT_EXTENSIONS.map(
  (ext) => `.${ext}`,
).join(",");
export const ALLOWED_PRODUCT_TYPES_LABEL = ALLOWED_PRODUCT_EXTENSIONS.map(
  (ext) => ext.toUpperCase(),
).join(", ");

export function getFileExtension(filename: string): string {
  const parts = filename.trim().split(".");
  if (parts.length < 2) {
    return "";
  }

  return parts.pop()?.toLowerCase() ?? "";
}

export function formatFileSizeMB(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0.00 MB";
  }

  const mb = bytes / (1024 * 1024);
  if (mb < 0.01) {
    return "< 0.01 MB";
  }

  return `${mb.toFixed(2)} MB`;
}

export function validateProductFile(file: {
  name: string;
  size: number;
}): { ok: true; extension: string } | { ok: false; error: string } {
  const extension = getFileExtension(file.name);

  if (!extension || !Object.hasOwn(ALLOWED_PRODUCT_TYPES, extension)) {
    const extLabel = extension ? ` (.${extension})` : "";
    return {
      ok: false,
      error: `Unsupported file type${extLabel}. Allowed types: ${ALLOWED_PRODUCT_TYPES_LABEL}.`,
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: "The selected file is empty. Please choose a valid file.",
    };
  }

  if (file.size > MAX_PRODUCT_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: `File size (${formatFileSizeMB(file.size)}) exceeds the ${MAX_PRODUCT_FILE_SIZE_MB} MB limit.`,
    };
  }

  return { ok: true, extension };
}

export function parsePreviewImageUrls(
  raw: string,
): { ok: true; urls: string[] } | { ok: false; error: string } {
  const entries = raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (entries.length === 0) {
    return { ok: true, urls: [] };
  }

  if (entries.length > MAX_PREVIEW_IMAGES) {
    return {
      ok: false,
      error: `You can add at most ${MAX_PREVIEW_IMAGES} preview image URLs.`,
    };
  }

  for (const entry of entries) {
    let parsed: URL;

    try {
      parsed = new URL(entry);
    } catch {
      return {
        ok: false,
        error: `Invalid preview image URL: "${entry}". Use a full http:// or https:// URL.`,
      };
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        ok: false,
        error: `Invalid preview image URL: "${entry}". Only http:// and https:// URLs are allowed.`,
      };
    }
  }

  return { ok: true, urls: entries };
}
