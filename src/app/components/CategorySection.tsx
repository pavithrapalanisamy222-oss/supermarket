
"use client";

import Link from "next/link";
import { ImageIcon } from "lucide-react";
import type { QuickCategory } from "@/app/types/home";

interface CategorySectionProps {
  categories: QuickCategory[];
}

export default function CategorySection({
  categories,
}: CategorySectionProps) {
  if (!categories.length) return null;

  return (
    <section id="categories" className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-600">
            Shop by Category
          </p>

          {/* <h2 className="mt-2 text-3xl font-bold text-[#193B2A]">
            Shop By Category
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Everything you need, organized for easy shopping.
          </p> */}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.parent_slug}?category=${category.slug}`}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white text-center transition hover:-translate-y-1 hover:border-green-200 hover:shadow-lg"
            >
              <div className="flex h-28 items-center justify-center overflow-hidden bg-[#F5F9F3] p-3">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <ImageIcon size={36} className="text-gray-300" />
                )}
              </div>

              <div className="px-2 py-3">
                <h3 className="text-sm font-bold text-[#193B2A]">
                  {category.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
