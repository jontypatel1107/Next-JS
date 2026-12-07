import { getRelatedProducts } from "@/backend/services/product.service";
import ProductCard from "./ProductCard";

export default async function RelatedProductsSection({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 4);
  if (related.length === 0) return null;

  return (
    <section className="mt-14 border-t border-[var(--border)] pt-10">
      <h2 className="mb-6 text-2xl font-bold tracking-tight">Related Products</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}
