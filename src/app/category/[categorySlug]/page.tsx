"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ImageIcon } from "lucide-react";

import AddToCartButton from "@/app/components/AddToCartButton";
import { getHomePage, getSupermarkets } from "@/lib/api";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

import type { Supermarket } from "@/app/types/supermarket";
import type {
  HomePageData,
  HomeProduct,
  HomeSubcategory,
} from "@/app/types/home";

function CategoryPageContent() {
const params = useParams();
const searchParams = useSearchParams();

const groupSlug = params.categorySlug as string;
const selectedCategorySlug = searchParams.get("category");

const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);
const [selectedStore, setSelectedStore] = useState<number | null>(null);

const [homeData, setHomeData] = useState<HomePageData | null>(null);
const [selectedSubcategoryId, setSelectedSubcategoryId] =
  useState<number | null>(null);

const [cart, setCart] = useState<Record<string, number>>({});

const [isLoadingStores, setIsLoadingStores] = useState(true);
const [isLoading, setIsLoading] = useState(true);

const [error, setError] = useState<string | null>(null);

useEffect(() => {
  let active = true;

  async function loadSupermarkets() {
    try {
      setIsLoadingStores(true);

      const data = await getSupermarkets();

      if (!active) return;

      const validStores = data.filter(
        (store) => Number.isInteger(store.id) && store.id > 0
      );

      setSupermarkets(validStores);

      setSelectedStore(
        validStores.length > 0 ? validStores[0].id : null
      );
    } catch (err) {
      console.error("Supermarket API error:", err);

      if (active) {
        setError("Unable to load supermarkets.");
        setIsLoading(false);
      }
    } finally {
      if (active) {
        setIsLoadingStores(false);
      }
    }
  }

  loadSupermarkets();

  return () => {
    active = false;
  };
}, []);



useEffect(() => {
  if (selectedStore === null || !Number.isInteger(selectedStore)) {
    return;
  }

  const storeId = selectedStore;
  let active = true;

  async function loadCategories() {
    try {
      setIsLoading(true);
      setError(null);

      const data = await getHomePage(storeId);

      if (active) {
        setHomeData(data);
      }
    } catch (err) {
      console.error("Category API error:", err);

      if (active) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load category."
        );
      }
    } finally {
      if (active) {
        setIsLoading(false);
      }
    }
  }

  loadCategories();

  return () => {
    active = false;
  };
}, [selectedStore]);

  // Level 1: Find the group using the URL slug.
  const group = homeData?.category_sections.find(
    (item) => item.slug === groupSlug
  );

  // Level 2: Find the selected category using the query parameter.
  const selectedCategory =
    group?.subcategories.find(
      (item) => item.slug === selectedCategorySlug
    ) ?? group?.subcategories[0];

  // Level 3: Find the selected subcategory.
  const selectedSubcategory: HomeSubcategory | undefined =
    selectedCategory?.subcategories.find(
      (item) => item.id === selectedSubcategoryId
    ) ?? selectedCategory?.subcategories[0];

  // Cart functions
  const addToCart = (id: string) => {
    setCart((previous) => ({
      ...previous,
      [id]: 1,
    }));
  };

  const increaseQuantity = (id: string) => {
    setCart((previous) => ({
      ...previous,
      [id]: (previous[id] || 0) + 1,
    }));
  };

  const decreaseQuantity = (id: string) => {
    setCart((previous) => {
      const updated = { ...previous };
      const quantity = (updated[id] || 0) - 1;

      if (quantity <= 0) {
        delete updated[id];
      } else {
        updated[id] = quantity;
      }

      return updated;
    });
  };


  const formatPrice = (price: string | number) =>
    Number(price).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  const formatQuantity = (product: HomeProduct) => {
    const quantity = Number(product.unit_quantity);

    const formatted = Number.isInteger(quantity)
      ? String(quantity)
      : String(quantity).replace(/0+$/, "").replace(/\.$/, "");

    return `${formatted} ${product.unit}`;
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center text-gray-500">
        Loading category...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-24 text-center text-red-600">
        {error}
      </div>
    );
  }

  if (!group || !selectedCategory) {
    return (
      <div className="py-24 text-center">
        <h2 className="text-2xl font-bold">
          Category not found
        </h2>

        <Link
          href="/"
          className="mt-4 inline-block text-green-700 underline"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const renderProduct = (product: HomeProduct) => {
    const id = String(product.id);
    const hasDiscount = Number(product.discount_percentage) > 0;

    return (
      <article key={product.id} className="min-w-0">
        <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-[#F5F8FC] p-3">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain"
            />
          ) : (
            <ImageIcon size={42} className="text-gray-300" />
          )}

          {hasDiscount && (
            <span className="absolute left-2 top-2 rounded bg-green-700 px-2 py-1 text-xs font-bold text-white">
              {Number(product.discount_percentage)}% OFF
            </span>
          )}

          <div className="absolute bottom-2 right-2">
            <AddToCartButton
              quantity={cart[id] || 0}
              onAdd={() => addToCart(id)}
              onIncrease={() => increaseQuantity(id)}
              onDecrease={() => decreaseQuantity(id)}
            />
          </div>
        </div>

        <div className="pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-green-700 px-2 py-1 text-sm font-bold text-white">
              ₹{formatPrice(product.selling_price)}
            </span>

            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through">
                ₹{formatPrice(product.mrp)}
              </span>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-gray-900">
            {product.name}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {formatQuantity(product)}
          </p>
        </div>
      </article>
    );
  };
  const headerSupermarkets = supermarkets.map((store) => ({
  ...store,
  id: store.id,
  description: "",
  minimumOrder: 0,
  deliveryCharge: 0,
  isOpen: true,
}));

  return (
    <main className="min-h-screen bg-white">
        <Header
      cart={cart}
        cartItems={[]}
      onIncrease={increaseQuantity}
      onDecrease={decreaseQuantity}
      selectedStore={selectedStore}
      onStoreChange={setSelectedStore}
      deliveryLocation="123 Main St, City, Country"
      supermarkets={headerSupermarkets}
    />
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-5 py-6">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/"
            className="text-gray-500 hover:text-green-700"
          >
            Home
          </Link>

          <ChevronRight size={16} className="text-gray-400" />

          <span className="text-gray-500">{group.name}</span>

          <ChevronRight size={16} className="text-gray-400" />

          <span className="font-semibold text-gray-900">
            {selectedCategory.name}
          </span>

          {selectedSubcategory && (
            <>
              <ChevronRight size={16} className="text-gray-400" />
              <span className="font-semibold text-gray-900">
                {selectedSubcategory.name}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Category layout */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 pb-12 md:grid-cols-[250px_minmax(0,1fr)]">

        {/* Left sidebar: Level 3 subcategories */}
        <aside className="border-b border-gray-200 pb-4 md:border-b-0 md:border-r md:pr-5">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            {selectedCategory.name}
          </h2>

          {selectedCategory.subcategories.length === 0 ? (
            <p className="text-sm text-gray-500">
              No subcategories available.
            </p>
          ) : (
            <div className="flex gap-3 overflow-x-auto md:block md:space-y-2">
              {selectedCategory.subcategories.map((subcategory) => {
                const isSelected =
                  selectedSubcategory?.id === subcategory.id;

                return (
                  <button
                    key={subcategory.id}
                    type="button"
                    onClick={() =>
                      setSelectedSubcategoryId(subcategory.id)
                    }
                    className={`flex min-w-[155px] items-center gap-3 border-l-2 px-3 py-3 text-left transition md:w-full ${
                      isSelected
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-transparent text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                      {subcategory.image ? (
                        <img
                          src={subcategory.image}
                          alt={subcategory.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <ImageIcon className="text-gray-300" />
                      )}
                    </div>

                    <span className="text-sm font-semibold">
                      {subcategory.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right side: Products */}
        <section className="min-w-0">
          <h1 className="mb-5 text-2xl font-bold text-gray-900">
            {selectedSubcategory
              ? `Buy ${selectedSubcategory.name} Online`
              : selectedCategory.name}
          </h1>

          {!selectedSubcategory ||
          selectedSubcategory.products.length === 0 ? (
            <div className="rounded-xl bg-gray-50 p-10 text-center text-gray-500">
              No products available in this subcategory.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {selectedSubcategory.products.map(renderProduct)}
            </div>
          )}
        </section>
      </div>
      <Footer />
    </main>
  );
}

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-gray-500">
          Loading category...
        </div>
      }
    >
      <CategoryPageContent />
    </Suspense>
  );
}
