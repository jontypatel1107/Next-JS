import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/backend/lib/auth-helpers";
import { getProductById } from "@/backend/services/product.service";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Product | Admin",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { isAdmin }] = await Promise.all([
    params,
    requireAdmin("/admin/products"),
  ]);

  if (!isAdmin) {
    notFound();
  }

  const product = await getProductById(id, true);
  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={14} /> Back to Products
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Edit Product
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">{product.name}</p>
      </div>

      <ProductForm product={product} />
    </div>
  );
}
