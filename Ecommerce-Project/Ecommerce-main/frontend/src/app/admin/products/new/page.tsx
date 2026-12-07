import Link from "next/link";
import type { Metadata } from "next";
import ProductForm from "@/components/admin/ProductForm";

export const metadata: Metadata = {
  title: "Add Product",
};

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          ← Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Add New Product</h1>
      </div>

      <ProductForm />
    </div>
  );
}
