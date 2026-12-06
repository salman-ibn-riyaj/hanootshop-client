"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { z } from "zod";

type CatalogOption = { id: string; name: string };
type ProductImage = { id?: string; url: string; publicId?: string | null; alt?: string | null; sortOrder: number };
type Variant = {
  id?: string;
  sku: string;
  size: string;
  color: string;
  storage: string;
  priceOverride: string;
  stock: string;
  image: string;
};
type Spec = { key: string; value: string };
type ProductData = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  categoryId: string | null;
  brandId: string | null;
  basePrice: string;
  salePrice: string | null;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  costPrice: string | null;
  sku: string | null;
  barcode: string | null;
  lowStockThreshold: number;
  allowBackorder: boolean;
  status: "draft" | "active" | "archived";
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  weight: string | null;
  dimensions: string | null;
  freeShipping: boolean;
  warrantyPolicy: string | null;
  returnPolicy: string | null;
  countryOfOrigin: string | null;
  sizeGuide: string | null;
  videoUrl: string | null;
  tags: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  ogImage: string | null;
  images: ProductImage[];
  variants: Array<Variant & { stock: number; priceOverride: string | null; isDefault?: boolean }>;
  specs: Spec[];
  collectionIds: string[];
};

type Fields = Omit<ProductData, "id" | "images" | "variants" | "specs" | "collectionIds" | "categoryId" | "brandId" | "basePrice" | "salePrice" | "saleStartsAt" | "saleEndsAt" | "costPrice" | "weight" | "stockQuantity"> & {
  categoryId: string;
  brandId: string;
  basePrice: string;
  salePrice: string;
  saleStartsAt: string;
  saleEndsAt: string;
  costPrice: string;
  weight: string;
  stockQuantity: string;
};

const emptyFields: Fields = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  categoryId: "",
  brandId: "",
  basePrice: "",
  salePrice: "",
  saleStartsAt: "",
  saleEndsAt: "",
  costPrice: "",
  sku: "",
  barcode: "",
  lowStockThreshold: 5,
  allowBackorder: false,
  status: "draft",
  isFeatured: false,
  isNew: false,
  isBestSeller: false,
  weight: "",
  dimensions: "",
  freeShipping: false,
  warrantyPolicy: "",
  returnPolicy: "",
  countryOfOrigin: "",
  sizeGuide: "",
  videoUrl: "",
  tags: [],
  metaTitle: "",
  metaDescription: "",
  ogImage: "",
  stockQuantity: "0",
};

const productFormSchema = z.object({
  name: z.string().trim().min(2, "Enter a product name"),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase, hyphenated slug"),
  basePrice: z.coerce.number().positive("Price must be greater than zero"),
  images: z.array(z.object({ url: z.string().url() })).min(1, "Upload at least one product image"),
});

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

function makeSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function initialFields(product: ProductData): Fields {
  const defaultVariant = product.variants.find((variant) => variant.isDefault);
  return {
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription ?? "",
    description: product.description ?? "",
    categoryId: product.categoryId ?? "",
    brandId: product.brandId ?? "",
    basePrice: product.basePrice,
    salePrice: product.salePrice ?? "",
    saleStartsAt: product.saleStartsAt?.slice(0, 16) ?? "",
    saleEndsAt: product.saleEndsAt?.slice(0, 16) ?? "",
    costPrice: product.costPrice ?? "",
    sku: product.sku ?? "",
    barcode: product.barcode ?? "",
    lowStockThreshold: product.lowStockThreshold,
    allowBackorder: product.allowBackorder,
    status: product.status,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isBestSeller: product.isBestSeller,
    weight: product.weight ?? "",
    dimensions: product.dimensions ?? "",
    freeShipping: product.freeShipping,
    warrantyPolicy: product.warrantyPolicy ?? "",
    returnPolicy: product.returnPolicy ?? "",
    countryOfOrigin: product.countryOfOrigin ?? "",
    sizeGuide: product.sizeGuide ?? "",
    videoUrl: product.videoUrl ?? "",
    tags: product.tags ?? [],
    metaTitle: product.metaTitle ?? "",
    metaDescription: product.metaDescription ?? "",
    ogImage: product.ogImage ?? "",
    stockQuantity: String(defaultVariant?.stock ?? 0),
  };
}

function formatProduct(product: ProductData) {
  return {
    ...product,
    images: product.images.map((image) => ({ ...image, publicId: image.publicId ?? undefined, alt: image.alt ?? "" })),
    variants: product.variants.filter((variant) => !variant.isDefault).map((variant) => ({
      ...variant,
      size: variant.size ?? "",
      color: variant.color ?? "",
      storage: variant.storage ?? "",
      priceOverride: variant.priceOverride ?? "",
      stock: String(variant.stock),
      image: variant.image ?? "",
    })),
  };
}

async function responseData<T>(response: Response): Promise<T> {
  const result = await response.json() as { data?: T; message?: string };
  if (!response.ok || result.data === undefined) {
    throw new Error(result.message ?? `Request failed (${response.status})`);
  }
  return result.data;
}

export function ProductForm({ productId }: Readonly<{ productId?: string }>) {
  const router = useRouter();
  const pathname = usePathname();
  const productsPath = pathname.startsWith("/dashboard/superadmin") ? "/dashboard/superadmin/products" : "/dashboard/admin/products";
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [specs, setSpecs] = useState<Spec[]>([]);
  const [collectionIds, setCollectionIds] = useState<string[]>([]);
  const [categories, setCategories] = useState<CatalogOption[]>([]);
  const [brands, setBrands] = useState<CatalogOption[]>([]);
  const [collections, setCollections] = useState<CatalogOption[]>([]);
  const [collectionSearch, setCollectionSearch] = useState("");
  const [loading, setLoading] = useState(Boolean(productId));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const shownCollections = useMemo(() => collections.filter((item) => item.name.toLowerCase().includes(collectionSearch.toLowerCase())), [collections, collectionSearch]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [categoryRows, brandRows, collectionRows] = await Promise.all([
          fetch(`${apiBase}/api/v1/categories`).then(responseData<CatalogOption[]>),
          fetch(`${apiBase}/api/v1/brands`).then(responseData<CatalogOption[]>),
          fetch(`${apiBase}/api/v1/admin/collections`, { credentials: "include" }).then(responseData<CatalogOption[]>),
        ]);
        if (!active) return;
        setCategories(categoryRows);
        setBrands(brandRows);
        setCollections(collectionRows);
        if (productId) {
          const product = await fetch(`${apiBase}/api/v1/admin/products/${productId}`, { credentials: "include" }).then(responseData<ProductData>);
          if (!active) return;
          const formatted = formatProduct(product);
          setFields(initialFields(product));
          setImages(product.images);
          setVariants(formatted.variants);
          setSpecs(product.specs ?? []);
          setCollectionIds(product.collectionIds ?? []);
        } else {
          const presetCollection = new URLSearchParams(window.location.search).get("collection");
          if (presetCollection && collectionRows.some((item) => item.id === presetCollection)) setCollectionIds([presetCollection]);
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load catalog data");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [productId]);

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  async function uploadImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    setUploading(true);
    setError("");
    const uploaded: ProductImage[] = [];
    try {
      const signature = await fetch(`${apiBase}/api/v1/admin/upload/signature`, { method: "POST", credentials: "include" }).then(responseData<{ timestamp: number; folder: string; signature: string; cloudName: string; apiKey: string }>);
      for (const file of files) {
        const body = new FormData();
        body.set("file", file);
        body.set("api_key", signature.apiKey);
        body.set("timestamp", String(signature.timestamp));
        body.set("folder", signature.folder);
        body.set("signature", signature.signature);
        const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, { method: "POST", body });
        const result = await uploadResponse.json() as { secure_url?: string; public_id?: string; error?: { message?: string } };
        if (!uploadResponse.ok || !result.secure_url || !result.public_id) throw new Error(result.error?.message ?? "Cloudinary image upload failed");
        uploaded.push({ url: result.secure_url, publicId: result.public_id, alt: fields.name, sortOrder: 0 });
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed");
    } finally {
      if (uploaded.length) {
        setImages((current) => [...current, ...uploaded].map((image, index) => ({ ...image, sortOrder: index })));
      }
      setUploading(false);
    }
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((image, position) => ({ ...image, sortOrder: position }));
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const validation = productFormSchema.safeParse({ ...fields, images });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "Check the required product fields");
      return;
    }
    setSaving(true);
    const payload = {
      ...fields,
      sku: fields.sku?.trim() || undefined,
      categoryId: fields.categoryId || null,
      brandId: fields.brandId || null,
      basePrice: Number(fields.basePrice),
      salePrice: fields.salePrice ? Number(fields.salePrice) : null,
      saleStartsAt: fields.saleStartsAt || null,
      saleEndsAt: fields.saleEndsAt || null,
      costPrice: fields.costPrice ? Number(fields.costPrice) : null,
      weight: fields.weight ? Number(fields.weight) : null,
      videoUrl: fields.videoUrl || null,
      ogImage: fields.ogImage || null,
      tags: fields.tags,
      collectionIds,
      images,
      variants: variants.map((variant) => ({
        ...variant,
        size: variant.size || undefined,
        color: variant.color || undefined,
        storage: variant.storage || undefined,
        priceOverride: variant.priceOverride ? Number(variant.priceOverride) : null,
        stock: Number(variant.stock),
        image: variant.image || null,
      })),
      specs: specs.filter((spec) => spec.key.trim() && spec.value.trim()),
      stockQuantity: Number(fields.stockQuantity),
    };
    try {
      const response = await fetch(`${apiBase}/api/v1/admin/products${productId ? `/${productId}` : ""}`, {
        method: productId ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      await responseData(response);
      router.push(productsPath);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Product could not be saved");
    } finally {
      setSaving(false);
    }
  }

  function addVariant() {
    setVariants((current) => [...current, { sku: "", size: "", color: "", storage: "", priceOverride: "", stock: "0", image: "" }]);
  }

  function updateVariant(index: number, key: keyof Variant, value: string) {
    setVariants((current) => current.map((variant, position) => position === index ? { ...variant, [key]: value } : variant));
  }

  if (loading) return <p className="p-8 text-muted-foreground">Loading product…</p>;

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 text-foreground sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Catalog management</p>
          <h1 className="text-2xl font-bold">{productId ? "Edit product" : "Add product"}</h1>
        </div>
        <Link className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-accent" href={productsPath}>Back to products</Link>
      </header>
      {error && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <form className="space-y-6" onSubmit={(event) => void submit(event)}>
        <section className="grid gap-4 rounded-xl border border-border bg-card p-5 md:grid-cols-2">
          <h2 className="text-lg font-semibold md:col-span-2">Product details</h2>
          <label className="space-y-1 text-sm">Name
            <input required minLength={2} className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.name} onChange={(event) => {
              const name = event.target.value;
              setFields((current) => ({ ...current, name, slug: current.slug || makeSlug(name) }));
            }} />
          </label>
          <label className="space-y-1 text-sm">Slug
            <input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.slug} onChange={(event) => update("slug", makeSlug(event.target.value))} />
          </label>
          <label className="space-y-1 text-sm">Category
            <select className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.categoryId} onChange={(event) => update("categoryId", event.target.value)}>
              <option value="">No category</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm">Brand
            <select className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.brandId} onChange={(event) => update("brandId", event.target.value)}>
              <option value="">No brand</option>{brands.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm md:col-span-2">Short description
            <textarea maxLength={500} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.shortDescription ?? ""} onChange={(event) => update("shortDescription", event.target.value)} />
          </label>
          <label className="space-y-1 text-sm md:col-span-2">Full description (Markdown supported)
            <textarea rows={6} className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.description ?? ""} onChange={(event) => update("description", event.target.value)} />
          </label>
          <label className="space-y-1 text-sm">Regular price (BDT)
            <input type="number" min="0.01" step="0.01" required className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.basePrice} onChange={(event) => update("basePrice", event.target.value)} />
          </label>
          <label className="space-y-1 text-sm">Status
            <select className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.status} onChange={(event) => update("status", event.target.value as Fields["status"])}>
              <option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option>
            </select>
          </label>
          <div className="space-y-2 md:col-span-2">
            <p className="text-sm font-medium">Collections</p>
            <input aria-label="Search collections" placeholder="Search collections…" className="w-full rounded-md border border-input bg-background px-3 py-2" value={collectionSearch} onChange={(event) => setCollectionSearch(event.target.value)} />
            <div className="grid max-h-40 gap-2 overflow-auto rounded-md border border-border p-3 sm:grid-cols-2">
              {shownCollections.map((collection) => <label key={collection.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={collectionIds.includes(collection.id)} onChange={(event) => setCollectionIds((current) => event.target.checked ? [...current, collection.id] : current.filter((id) => id !== collection.id))} />
                {collection.name}
              </label>)}
              {!shownCollections.length && <span className="text-sm text-muted-foreground">No matching collections</span>}
            </div>
          </div>
          <div className="space-y-3 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">Images (at least one required)</p>
              <label className="cursor-pointer rounded-md border border-border px-3 py-2 text-sm hover:bg-accent">
                {uploading ? "Uploading…" : "Upload images"}
                <input type="file" accept="image/*" multiple disabled={uploading} className="sr-only" onChange={(event) => void uploadImages(event)} />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((image, index) => <div key={`${image.publicId ?? image.url}-${index}`} className="space-y-2 rounded-lg border border-border p-2">
                <div className="relative aspect-square overflow-hidden rounded bg-muted"><Image src={image.url} alt={image.alt ?? fields.name} fill sizes="160px" className="object-cover" /></div>
                <div className="flex justify-between gap-1">
                  <button type="button" className="text-xs underline disabled:opacity-40" disabled={index === 0} onClick={() => moveImage(index, -1)}>Move left</button>
                  <button type="button" className="text-xs underline disabled:opacity-40" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)}>Move right</button>
                  <button type="button" className="text-xs text-destructive underline" onClick={() => setImages((current) => current.filter((_, position) => position !== index).map((item, position) => ({ ...item, sortOrder: position })))}>Remove</button>
                </div>
              </div>)}
            </div>
          </div>
        </section>

        <details className="rounded-xl border border-border bg-card p-5" open>
          <summary className="cursor-pointer text-lg font-semibold">Inventory and variants</summary>
          {variants.length === 0 ? <label className="mt-4 block max-w-xs space-y-1 text-sm">Stock quantity
            <input type="number" min="0" step="1" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.stockQuantity} onChange={(event) => update("stockQuantity", event.target.value)} />
          </label> : null}
          <div className="mt-4 space-y-3">
            {variants.map((variant, index) => <fieldset key={variant.id ?? index} className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-4">
              <legend className="px-1 text-sm">Variant {index + 1}</legend>
              {(["sku", "size", "color", "storage"] as const).map((key) => <label key={key} className="space-y-1 text-xs capitalize">{key}
                <input required={key === "sku"} className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={variant[key]} onChange={(event) => updateVariant(index, key, event.target.value)} />
              </label>)}
              <label className="space-y-1 text-xs">Price override (BDT)
                <input type="number" min="0.01" step="0.01" className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={variant.priceOverride} onChange={(event) => updateVariant(index, "priceOverride", event.target.value)} />
              </label>
              <label className="space-y-1 text-xs">Stock
                <input required type="number" min="0" className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={variant.stock} onChange={(event) => updateVariant(index, "stock", event.target.value)} />
              </label>
              <label className="space-y-1 text-xs sm:col-span-2">Variant image URL (optional)
                <input type="url" className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={variant.image} onChange={(event) => updateVariant(index, "image", event.target.value)} />
              </label>
              <button type="button" className="self-end text-left text-sm text-destructive underline" onClick={() => setVariants((current) => current.filter((_, position) => position !== index))}>Remove variant</button>
            </fieldset>)}
            <button type="button" className="rounded-md border border-border px-3 py-2 text-sm hover:bg-accent" onClick={addVariant}>Add variant (replaces simple stock)</button>
          </div>
        </details>

        <details className="rounded-xl border border-border bg-card p-5">
          <summary className="cursor-pointer text-lg font-semibold">Advanced product details</summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1 text-sm">Sale price<input type="number" min="0.01" step="0.01" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.salePrice} onChange={(event) => update("salePrice", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Sale starts<input type="datetime-local" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.saleStartsAt} onChange={(event) => update("saleStartsAt", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Sale ends<input type="datetime-local" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.saleEndsAt} onChange={(event) => update("saleEndsAt", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Cost price (admin only)<input type="number" min="0.01" step="0.01" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.costPrice} onChange={(event) => update("costPrice", event.target.value)} /></label>
            <label className="space-y-1 text-sm">SKU<input className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.sku ?? ""} onChange={(event) => update("sku", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Barcode<input className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.barcode ?? ""} onChange={(event) => update("barcode", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Low-stock threshold<input type="number" min="0" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.lowStockThreshold} onChange={(event) => update("lowStockThreshold", Number(event.target.value))} /></label>
            <label className="space-y-1 text-sm">Weight (kg)<input type="number" min="0" step="0.001" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.weight} onChange={(event) => update("weight", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Dimensions (L×W×H)<input className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.dimensions ?? ""} onChange={(event) => update("dimensions", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Country of origin<input className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.countryOfOrigin ?? ""} onChange={(event) => update("countryOfOrigin", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Video URL<input type="url" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.videoUrl ?? ""} onChange={(event) => update("videoUrl", event.target.value)} /></label>
            <label className="space-y-1 text-sm">OG image URL<input type="url" className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.ogImage ?? ""} onChange={(event) => update("ogImage", event.target.value)} /></label>
            <label className="space-y-1 text-sm sm:col-span-2 lg:col-span-3">Warranty policy<textarea rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.warrantyPolicy ?? ""} onChange={(event) => update("warrantyPolicy", event.target.value)} /></label>
            <label className="space-y-1 text-sm sm:col-span-2 lg:col-span-3">Return policy<textarea rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.returnPolicy ?? ""} onChange={(event) => update("returnPolicy", event.target.value)} /></label>
            <label className="space-y-1 text-sm sm:col-span-2 lg:col-span-3">Size guide<textarea rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.sizeGuide ?? ""} onChange={(event) => update("sizeGuide", event.target.value)} /></label>
            <label className="space-y-1 text-sm">Tags (comma separated)<input className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.tags.join(", ")} onChange={(event) => update("tags", event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean))} /></label>
            <label className="space-y-1 text-sm">SEO title<input maxLength={200} className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.metaTitle ?? ""} onChange={(event) => update("metaTitle", event.target.value)} /></label>
            <label className="space-y-1 text-sm sm:col-span-2">SEO description<textarea maxLength={500} rows={2} className="w-full rounded-md border border-input bg-background px-3 py-2" value={fields.metaDescription ?? ""} onChange={(event) => update("metaDescription", event.target.value)} /></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={fields.allowBackorder} onChange={(event) => update("allowBackorder", event.target.checked)} />Allow backorder</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={fields.freeShipping} onChange={(event) => update("freeShipping", event.target.checked)} />Free shipping</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={fields.isFeatured} onChange={(event) => update("isFeatured", event.target.checked)} />Featured</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={fields.isNew} onChange={(event) => update("isNew", event.target.checked)} />New</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={fields.isBestSeller} onChange={(event) => update("isBestSeller", event.target.checked)} />Best seller</label>
          </div>
        </details>

        <details className="rounded-xl border border-border bg-card p-5">
          <summary className="cursor-pointer text-lg font-semibold">Specifications</summary>
          <div className="mt-4 space-y-2">
            {specs.map((spec, index) => <div key={index} className="grid grid-cols-[1fr_2fr_auto] gap-2">
              <input aria-label="Specification name" placeholder="Material" className="min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm" value={spec.key} onChange={(event) => setSpecs((current) => current.map((item, position) => position === index ? { ...item, key: event.target.value } : item))} />
              <input aria-label="Specification value" placeholder="Cotton" className="min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm" value={spec.value} onChange={(event) => setSpecs((current) => current.map((item, position) => position === index ? { ...item, value: event.target.value } : item))} />
              <button type="button" className="text-sm text-destructive underline" onClick={() => setSpecs((current) => current.filter((_, position) => position !== index))}>Remove</button>
            </div>)}
            <button type="button" className="rounded-md border border-border px-3 py-2 text-sm hover:bg-accent" onClick={() => setSpecs((current) => [...current, { key: "", value: "" }])}>Add specification</button>
          </div>
        </details>
        <div className="flex justify-end gap-3">
          <Link className="rounded-lg border border-border px-4 py-2.5 text-sm hover:bg-accent" href={productsPath}>Cancel</Link>
          <button type="submit" disabled={saving || uploading} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : productId ? "Save changes" : "Create product"}</button>
        </div>
      </form>
    </main>
  );
}
