"use client";

import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileArchive,
  FileText,
  ImageIcon,
  LoaderCircle,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { ProtectedPage } from "@/components/protected-page";
import { apiFetch } from "@/lib/api";
import {
  ALLOWED_PRODUCT_ACCEPT,
  ALLOWED_PRODUCT_TYPES_LABEL,
  MAX_PRODUCT_FILE_SIZE_MB,
  formatFileSizeMB,
  getFileExtension,
  parsePreviewImageUrls,
  validateProductFile,
} from "@/lib/product-upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Category = {
  name: string;
  slug: string;
};

function FileTypeIcon({ extension }: { extension: string }) {
  if (extension === "zip") {
    return <FileArchive className="h-5 w-5" aria-hidden="true" />;
  }

  if (extension === "pdf") {
    return <FileText className="h-5 w-5" aria-hidden="true" />;
  }

  return <ImageIcon className="h-5 w-5" aria-hidden="true" />;
}

export default function AddProduct() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    name: "",
    category: "UI Kits",
    shortDescription: "",
    description: "",
    thumbnailUrl: "",
    previewImageUrls: "",
    regularPrice: "",
    discountPrice: "",
    tags: "",
    fileType: "zip",
    fileSizeBytes: "",
    storageKey: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ data: Category[] }>("/products/categories")
      .then((r) => setCategories(r.data))
      .catch(() => setCategories([]));
  }, []);

  const change = (key: string, value: string) =>
    setForm((old) => ({ ...old, [key]: value }));

  const isLocked = uploading || submitting;

  function clearUploadedMeta() {
    setForm((old) => ({
      ...old,
      storageKey: "",
      fileSizeBytes: "",
      fileType: "zip",
    }));
  }

  function handleFileSelection(nextFile: File | null) {
    if (!nextFile) {
      return;
    }

    setError("");
    const validation = validateProductFile(nextFile);

    if (!validation.ok) {
      setFile(null);
      clearUploadedMeta();
      setFileError(validation.error);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    // Reset any previously uploaded storage key when a new file is selected.
    clearUploadedMeta();
    setFileError("");
    setFile(nextFile);
  }

  function removeFile() {
    if (isLocked) {
      return;
    }

    setFile(null);
    setFileError("");
    clearUploadedMeta();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function openFilePicker() {
    if (!isLocked) {
      fileInputRef.current?.click();
    }
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!isLocked) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    if (isLocked) {
      return;
    }

    const droppedFile = event.dataTransfer.files?.[0] ?? null;
    handleFileSelection(droppedFile);
  }

  async function upload(): Promise<{
    storageKey: string;
    fileSizeBytes: number;
    fileType: string;
  }> {
    if (!file) {
      throw new Error("Choose a digital product file first.");
    }

    const validation = validateProductFile(file);
    if (!validation.ok) {
      setFileError(validation.error);
      throw new Error(validation.error);
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploaded = await apiFetch<{
        data: {
          storageKey: string;
          fileSizeBytes: number;
          fileType: string;
        };
      }>("/storage/upload", {
        method: "POST",
        body: formData,
      });

      setForm((old) => ({
        ...old,
        storageKey: uploaded.data.storageKey,
        fileSizeBytes: String(uploaded.data.fileSizeBytes),
        fileType: uploaded.data.fileType,
      }));

      return uploaded.data;
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();

    if (isLocked) {
      return;
    }

    setError("");

    const previewResult = parsePreviewImageUrls(form.previewImageUrls);
    if (!previewResult.ok) {
      setError(previewResult.error);
      return;
    }

    if (!form.storageKey && !file) {
      setFileError("Choose a digital product file before submitting.");
      setError("Choose a digital product file before submitting.");
      return;
    }

    setSubmitting(true);
    let navigating = false;

    try {
      const uploadMeta = form.storageKey
        ? {
            storageKey: form.storageKey,
            fileSizeBytes: Number(form.fileSizeBytes),
            fileType: form.fileType,
          }
        : await upload();

      await apiFetch("/products", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          category: form.category,
          shortDescription: form.shortDescription,
          description: form.description,
          thumbnailUrl: form.thumbnailUrl,
          regularPrice: Number(form.regularPrice),
          ...(form.discountPrice
            ? { discountPrice: Number(form.discountPrice) }
            : {}),
          tags: form.tags
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          previewImages: previewResult.urls,
          ...uploadMeta,
        }),
      });

      navigating = true;
      router.push("/dashboard/seller/products");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create product.",
      );
    } finally {
      if (!navigating) {
        setSubmitting(false);
      }
    }
  }

  const selectedExtension = file
    ? getFileExtension(file.name)
    : form.storageKey
      ? form.fileType.toLowerCase()
      : "";
  const isUploaded = Boolean(form.storageKey);

  return (
    <ProtectedPage roles={["seller"]}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Submit a digital product</CardTitle>

          <p className="text-sm text-[#788278]">
            Files are uploaded to private storage and products start as Pending
            until Admin approval.
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            {(
              [
                ["name", "Product name"],
                ["shortDescription", "Short description"],
                ["thumbnailUrl", "Thumbnail image URL"],
                [
                  "previewImageUrls",
                  "Preview image URLs (comma separated, optional)",
                ],
                ["regularPrice", "Regular price (BDT)"],
                ["discountPrice", "Discount price (optional)"],
                ["tags", "Tags (comma separated)"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="grid gap-2">
                <Label htmlFor={key}>{label}</Label>

                <Input
                  id={key}
                  value={form[key]}
                  onChange={(e) => change(key, e.target.value)}
                  required={
                    key !== "discountPrice" && key !== "previewImageUrls"
                  }
                  disabled={isLocked}
                />
              </div>
            ))}

            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>

              <select
                id="category"
                value={form.category}
                onChange={(e) => change("category", e.target.value)}
                disabled={isLocked}
                className="h-11 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                {(categories.length
                  ? categories
                  : [
                      { name: "UI Kits", slug: "ui-kits" },
                      {
                        name: "Website Templates",
                        slug: "website-templates",
                      },
                      { name: "Source Code", slug: "source-code" },
                    ]
                ).map((x) => (
                  <option key={x.slug} value={x.name}>
                    {x.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="digitalFile">Digital product file</Label>

              <input
                ref={fileInputRef}
                id="digitalFile"
                type="file"
                className="peer sr-only"
                accept={ALLOWED_PRODUCT_ACCEPT}
                disabled={isLocked}
                onChange={(e) =>
                  handleFileSelection(e.target.files?.[0] ?? null)
                }
                aria-invalid={Boolean(fileError)}
                aria-describedby={
                  fileError ? "digitalFile-error digitalFile-help" : "digitalFile-help"
                }
              />

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`rounded-2xl border p-4 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#a8ce69] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background dark:peer-focus-visible:ring-[#b9c8aa] dark:peer-focus-visible:ring-offset-card sm:p-5 ${
                  fileError
                    ? "border-red-300 bg-red-50/60 dark:border-red-500/50 dark:bg-red-950/35"
                    : file || isUploaded
                      ? "border-[#a8ce69] bg-[#f4f8ee] dark:border-[#7c8f70] dark:bg-[#273129]"
                      : isDragging
                        ? "border-[#a8ce69] bg-secondary dark:border-[#b9c8aa]"
                        : "border-dashed border-[#cfd8ca] bg-background hover:border-[#a8ce69] dark:border-[#525d50] dark:hover:border-[#b9c8aa]"
                }`}
              >
                {!file && !isUploaded ? (
                  <label
                    htmlFor="digitalFile"
                    className={`flex flex-col items-center justify-center gap-3 py-4 text-center sm:flex-row sm:justify-between sm:text-left ${
                      isLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-3 sm:flex-row">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-secondary text-[#52684a] dark:text-[#c8d4bb]">
                        <UploadCloud className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <div className="grid gap-1">
                        <p className="text-sm font-semibold text-foreground">
                          Choose a file or drag and drop it here
                        </p>
                        <p
                          id="digitalFile-help"
                          className="text-xs text-[#68716a] dark:text-[#b0b4bb]"
                        >
                          Accepted: {ALLOWED_PRODUCT_TYPES_LABEL} · Max{" "}
                          {MAX_PRODUCT_FILE_SIZE_MB} MB · Stored privately
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted dark:border-[#444b54] dark:bg-[#24282f] dark:hover:bg-[#323842]">
                      Browse file
                    </span>
                  </label>
                ) : (
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#171a19] text-[#c7f36b]">
                        <FileTypeIcon extension={selectedExtension} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {file ? file.name : "Uploaded private file"}
                          </p>

                          {uploading ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                              <LoaderCircle
                                className="h-3 w-3 animate-spin"
                                aria-hidden="true"
                              />
                              Uploading…
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-accent-foreground">
                              <CheckCircle2
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              {isUploaded
                                ? "Uploaded to private storage"
                                : "File selected"}
                            </span>
                          )}
                        </div>

                        <p
                          id="digitalFile-help"
                          className="mt-1 text-xs text-[#59635b] dark:text-[#b0b4bb]"
                        >
                          {selectedExtension
                            ? selectedExtension.toUpperCase()
                            : "FILE"}
                          {" · "}
                          {formatFileSizeMB(
                            file ? file.size : Number(form.fileSizeBytes),
                          )}
                          {" · "}
                          {uploading
                            ? "Uploading file to private storage…"
                            : isUploaded
                              ? "Not publicly accessible"
                              : "Ready to upload on submit (private storage)"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isLocked}
                        onClick={openFilePicker}
                        className="border-border bg-card text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-[#a8ce69] focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-[#4c5560] dark:bg-[#24282f] dark:hover:bg-[#323842] dark:focus-visible:ring-[#b9c8aa] dark:focus-visible:ring-offset-[#273129]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Change file
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isLocked}
                        onClick={removeFile}
                        className="border border-transparent text-red-700 hover:bg-red-50 hover:text-red-800 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-red-500/30 dark:text-red-300 dark:hover:bg-red-950/50 dark:hover:text-red-200 dark:focus-visible:ring-red-400 dark:focus-visible:ring-offset-[#273129]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {fileError && (
                <p
                  id="digitalFile-error"
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-transparent bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{fileError}</span>
                </p>
              )}
            </div>

            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="description">Full description</Label>

              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => change("description", e.target.value)}
                required
                minLength={30}
                disabled={isLocked}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="md:col-span-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div className="md:col-span-2">
              <Button type="submit" disabled={isLocked}>
                {isLocked && (
                  <LoaderCircle
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                {uploading
                  ? "Uploading file to private storage…"
                  : submitting
                    ? "Submitting product…"
                    : "Submit for approval"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </ProtectedPage>
  );
}
