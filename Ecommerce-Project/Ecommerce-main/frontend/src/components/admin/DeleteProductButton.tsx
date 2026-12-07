"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProductAction } from "@/backend/actions/product.actions";

export default function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const ok = window.confirm(
      `Delete "${productName}"? If it has existing orders, it will be archived (marked inactive).`
    );
    if (!ok) return;

    setDeleting(true);
    await deleteProductAction(productId);
    setDeleting(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={deleting}
      onClick={handleDelete}
      aria-label={`Delete ${productName}`}
      className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
    >
      <Trash2 size={14} />
      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}
