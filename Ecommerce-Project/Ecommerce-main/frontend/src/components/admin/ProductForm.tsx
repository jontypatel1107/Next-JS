"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { productSchema } from "@/backend/validations/product";
import {
  createProductAction,
  updateProductAction,
} from "@/backend/actions/product.actions";
import type { IProductDTO } from "@/types";
import Button from "@/components/ui/Button";

const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(2000),
  price: z.coerce.number().positive("Price must be greater than 0."),
  stock: z.coerce.number().int("Stock must be a whole number.").min(0, "Stock cannot be negative."),
  category: z.string().trim().min(2, "Category is required."),
  subCategory: z.string().trim().min(2, "Subcategory is required."),
  brand: z.string().trim().min(2, "Brand is required.").max(60),
  imagesText: z
    .string()
    .trim()
    .min(1, "Provide at least one image URL.")
    .refine(
      (val) => {
        const urls = val
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean);
        return (
          urls.length > 0 &&
          urls.every((u) => z.string().url().safeParse(u).success)
        );
      },
      { message: "Each line/entry must be a valid URL." }
    ),
  variantsText: z
    .string()
    .trim()
    .min(1, "Provide at least one variant.")
    .refine(
      (val) =>
        val
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean).length > 0,
      { message: "Provide at least one variant." }
    ),
  isActive: z.boolean(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

export default function ProductForm({
  product,
}: {
  product?: IProductDTO;
}) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const [serverError, setServerError] = useState("");
  const [serverSuccess, setServerSuccess] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as never,
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      stock: product?.stock ?? 0,
      category: product?.category ?? "",
      subCategory: product?.subCategory ?? "",
      brand: product?.brand ?? "",
      imagesText: product?.images.join("\n") ?? "",
      variantsText: product?.variants.join(", ") ?? "Standard",
      isActive: product?.isActive ?? true,
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setServerError("");
    setServerSuccess("");

    const images = values.imagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const variants = values.variantsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = productSchema.safeParse({
      name: values.name,
      description: values.description,
      price: values.price,
      stock: values.stock,
      category: values.category,
      subCategory: values.subCategory,
      brand: values.brand,
      images,
      variants,
      isActive: values.isActive,
    });

    if (!payload.success) {
      const firstErr = Object.values(payload.error.flatten().fieldErrors).flat()[0];
      setServerError(
        typeof firstErr === "string"
          ? firstErr
          : "Please check your image URLs and fields."
      );
      return;
    }

    const action = isEdit && product
      ? updateProductAction.bind(null, product._id)
      : createProductAction;

    const res = await action(payload.data);
    if (!res.success) {
      setServerError(res.message);
      return;
    }

    setServerSuccess(res.message);
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-3xl space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}
      {serverSuccess && (
        <div
          role="alert"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {serverSuccess}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prod-name" className="block text-sm font-medium">
            Product Name
          </label>
          <input
            id="prod-name"
            type="text"
            {...register("name")}
            aria-describedby={errors.name ? "err-name" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.name && (
            <p id="err-name" role="alert" className="mt-1 text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-brand" className="block text-sm font-medium">
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            aria-describedby={errors.brand ? "err-brand" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.brand && (
            <p id="err-brand" role="alert" className="mt-1 text-xs text-red-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="prod-desc" className="block text-sm font-medium">
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={3}
          {...register("description")}
          aria-describedby={errors.description ? "err-desc" : undefined}
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.description && (
          <p id="err-desc" role="alert" className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="prod-price" className="block text-sm font-medium">
            Price (₹)
          </label>
          <input
            id="prod-price"
            type="number"
            step="1"
            {...register("price")}
            aria-describedby={errors.price ? "err-price" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.price && (
            <p id="err-price" role="alert" className="mt-1 text-xs text-red-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-stock" className="block text-sm font-medium">
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            step="1"
            {...register("stock")}
            aria-describedby={errors.stock ? "err-stock" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.stock && (
            <p id="err-stock" role="alert" className="mt-1 text-xs text-red-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-cat" className="block text-sm font-medium">
            Category
          </label>
          <input
            id="prod-cat"
            type="text"
            placeholder="shirting"
            {...register("category")}
            aria-describedby={errors.category ? "err-cat" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.category && (
            <p id="err-cat" role="alert" className="mt-1 text-xs text-red-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-subcat" className="block text-sm font-medium">
            Subcategory
          </label>
          <input
            id="prod-subcat"
            type="text"
            placeholder="shirts"
            {...register("subCategory")}
            aria-describedby={errors.subCategory ? "err-subcat" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {errors.subCategory && (
            <p id="err-subcat" role="alert" className="mt-1 text-xs text-red-600">
              {errors.subCategory.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="prod-images" className="block text-sm font-medium">
          Image URLs (one per line)
        </label>
        <textarea
          id="prod-images"
          rows={2}
          {...register("imagesText")}
          aria-describedby={errors.imagesText ? "err-images" : undefined}
          placeholder="https://images.unsplash.com/..."
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.imagesText && (
          <p id="err-images" role="alert" className="mt-1 text-xs text-red-600">
            {errors.imagesText.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="prod-variants" className="block text-sm font-medium">
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          type="text"
          {...register("variantsText")}
          aria-describedby={errors.variantsText ? "err-variants" : undefined}
          placeholder="S, M, L, XL"
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
        />
        {errors.variantsText && (
          <p id="err-variants" role="alert" className="mt-1 text-xs text-red-600">
            {errors.variantsText.message}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          id="prod-active"
          type="checkbox"
          {...register("isActive")}
          className="h-4 w-4 rounded border-slate-300"
        />
        <label htmlFor="prod-active" className="text-sm font-medium">
          Active (visible on storefront)
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? isEdit
              ? "Updating..."
              : "Creating..."
            : isEdit
            ? "Update Product"
            : "Create Product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
