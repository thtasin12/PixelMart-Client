"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ProtectedPage } from "@/components/protected-page";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Category = {
  name: string
  slug: string
}

const allowedTypes: Record<string, string> = {
  zip: "application/zip",
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml"
}

export default function AddProduct() {
  const router = useRouter()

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
    storageKey: ""
  })

  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    apiFetch<{ data: Category[] }>("/products/categories")
      .then((r) => setCategories(r.data))
      .catch(() => setCategories([]))
  }, [])

  const change = (key: string, value: string) =>
    setForm((old) => ({ ...old, [key]: value }))

  async function upload(): Promise<{
    storageKey: string
    fileSizeBytes: number
    fileType: string
  }> {
    if (!file) {
      throw new Error("Choose a digital product file first.")
    }

    const ext = file.name.split(".").pop()?.toLowerCase() ?? ""

    if (!allowedTypes[ext]) {
      throw new Error(
        "Allowed file types: ZIP, PDF, PNG, JPG, WEBP and SVG."
      )
    }

    if (file.size > 250 * 1024 * 1024) {
      throw new Error("Maximum file size is 250 MB.")
    }

    setUploading(true)

    try {
      const formData = new FormData()

      formData.append("file", file)

      const uploaded = await apiFetch<{
        data: {
          storageKey: string
          fileSizeBytes: number
          fileType: string
        }
      }>("/storage/upload", {
        method: "POST",
        body: formData,
      })

      change("storageKey", uploaded.data.storageKey)
      change(
        "fileSizeBytes",
        String(uploaded.data.fileSizeBytes)
      )
      change("fileType", uploaded.data.fileType)

      return uploaded.data
    } finally {
      setUploading(false)
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()

    setError("")
    setBusy(true)

    try {
      const uploadMeta = form.storageKey
        ? {
            storageKey: form.storageKey,
            fileSizeBytes: Number(form.fileSizeBytes),
            fileType: form.fileType
          }
        : await upload()

      await apiFetch("/products", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          ...uploadMeta,
          regularPrice: Number(form.regularPrice),
          ...(form.discountPrice
            ? { discountPrice: Number(form.discountPrice) }
            : {}),
          tags: form.tags
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          previewImages: form.previewImageUrls
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        })
      })

      router.push("/dashboard/seller/products");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create product."
      );
    } finally {
      setBusy(false)
    }
  }

  return (
    <ProtectedPage roles={["seller"]}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            Submit a digital product
          </CardTitle>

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
                  "Preview image URLs (comma separated, optional)"
                ],
                ["regularPrice", "Regular price (BDT)"],
                ["discountPrice", "Discount price (optional)"],
                ["tags", "Tags (comma separated)"]
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="grid gap-2">
                <Label htmlFor={key}>{label}</Label>

                <Input
                  id={key}
                  value={form[key]}
                  onChange={(e) => change(key, e.target.value)}
                  required={key !== "discountPrice"}
                />
              </div>
            ))}

            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>

              <select
                id="category"
                value={form.category}
                onChange={(e) => change("category", e.target.value)}
                className="h-11 cursor-pointer rounded-xl border border-[#dfe5dc] bg-white px-3 text-sm"
              >
                {(
                  categories.length
                    ? categories
                    : [
                        { name: "UI Kits", slug: "ui-kits" },
                        {
                          name: "Website Templates",
                          slug: "website-templates"
                        },
                        { name: "Source Code", slug: "source-code" }
                      ]
                ).map((x) => (
                  <option key={x.slug} value={x.name}>
                    {x.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="digitalFile">Digital product file</Label>

              <Input
                id="digitalFile"
                type="file"
                className="cursor-pointer file:cursor-pointer"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required={!form.storageKey}
                accept=".zip,.pdf,.png,.jpg,.jpeg,.webp,.svg"
              />

              <p className="text-xs text-[#879187]">
                Max 250 MB. The file is not publicly accessible.
              </p>

              {form.storageKey && (
                <p className="text-xs text-green-700">
                  Private file uploaded successfully.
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
              <Button type="submit" disabled={busy || uploading}>
                {busy || uploading
                  ? "Uploading / submitting…"
                  : "Submit for approval"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </ProtectedPage>
  )
}