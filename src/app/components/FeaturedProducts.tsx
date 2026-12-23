
"use client";

import { ImageIcon } from "lucide-react";
import AddToCartButton from "@/app/components/AddToCartButton";
import type {
  HomeCategorySection,
  HomeProduct,
} from "@/app/types/home";

interface FeaturedProductsProps {
  categorySections: HomeCategorySection[];
  search: string;
  cart: Record<string, number>;
  onAdd: (product: HomeProduct) => void;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
}

function formatPrice(price: string | number) {
  return Number(price).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function formatUnitQuantity(product: HomeProduct) {
  const quantity = Number(product.unit_quantity);

  const formattedQuantity = Number.isInteger(quantity)
    ? String(quantity)
    : String(quantity).replace(/0+$/, "").replace(/\.$/, "");

  return `${formattedQuantity} ${product.unit}`;
}

export default function FeaturedProducts({
  categorySections,
  search,
  cart,
  onAdd,
  onIncrease,
  onDecrease,
}: FeaturedProductsProps) {
  const normalizedSearch = search.trim().toLowerCase();

  // Group → Category → Subcategory → Products
  const filteredSections = categorySections
    .map((group) => ({
      ...
      group,
      subcategories: group.subcategories
        .map((category) => ({
          ...category,
          subcategories: category.subcategories
            .map((subcategory) => ({
              ...subcategory,
              products: (subcategory.products ?? []).filter((product) =>
                product.name.toLowerCase().includes(normalizedSearch)
              ),
            }))
            .filter((subcategory) => subcategory.products.length > 0),
        }))
        .filter((category) => category.subcategories.length > 0),
    }))
    .filter((group) => group.subcategories.length > 0);

  const renderProduct = (product: HomeProduct) => {
    // Product ID is now the cart identifier.
    const productId = String(product.id);
    const discount = Number(product.discount_percentage);
    const hasDiscount = discount > 0;

    return (
      <article
        key={product.id}
        className="overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="relative flex h-36 items-center justify-center bg-gray-50 p-3">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-contain"
              loading="lazy"
            />
          ) : (
            <ImageIcon size={40} className="text-gray-300" />
          )}

          {hasDiscount && (
            <span className="absolute left-2 top-2 rounded-md bg-[#16834A] px-2 py-1 text-xs font-bold text-white">
              {discount}% OFF
            </span>
          )}
        </div>

        <div className="p-3">
          <h3 className="min-h-10 text-sm font-semibold text-[#193B2A]">
            {product.name}
            <p className="mt-1 text-xs text-gray-500">
            {formatUnitQuantity(product)}
          </p>
          </h3>

          

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#193B2A]">
              ₹{formatPrice(product.selling_price)}
            </span>

            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through">
                ₹{formatPrice(product.mrp)}
              </span>
            )}
          </div>

          <div className="mt-3">
            <AddToCartButton
              quantity={cart[productId] || 0}
              onAdd={() => onAdd(product)}
              onIncrease={() => onIncrease(productId)}
              onDecrease={() => onDecrease(productId)}
            />
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="products" className="mx-auto max-w-7xl px-5 py-14">
      {filteredSections.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center text-gray-500">
          {normalizedSearch
            ? "No products found. Try another search."
            : "No products available at the moment."}
        </p>
      ) : (
        <div className="space-y-14">
          {filteredSections.map((group) => (
            <div key={group.id}>
              <div className="space-y-10">
                {group.subcategories.map((category) => (
                  <div key={category.id}>
                    <div className="space-y-7">
                      {category.subcategories.map((subcategory) => (
                        <div key={subcategory.id}>
                          <h4 className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-600">
                            {subcategory.name}
                          </h4>

                          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                            {subcategory.products.map(renderProduct)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
