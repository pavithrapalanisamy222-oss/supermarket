export interface HomeProduct {
  id: number;
  inventory_id: number | null;
  name: string;
  description: string;
  image: string | null;
  unit: string;
  unit_quantity: string;
  stock_quantity: string;
  mrp: string;
  selling_price: string;
  discount_amount: string;
  discount_percentage: number;
}

// Level 3: Subcategory → Products
export interface HomeSubcategory {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  products: HomeProduct[];
}

// Level 2: Category → Subcategories
export interface HomeCategory {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  subcategories: HomeSubcategory[];
}

// Level 1: Group → Categories
export interface HomeCategorySection {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  subcategories: HomeCategory[];
}

export interface QuickCategory {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  parent_slug: string;
}

export interface HomePageData {
  quick_categories: QuickCategory[];
  category_sections: HomeCategorySection[];
}