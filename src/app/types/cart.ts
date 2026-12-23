export interface CartItem {
  // Backend cart item ID; guest cart items won't have one.
  id?: number;

  product_id: number;
  product_name: string;
  image: string | null;
  unit: string;
  unit_quantity: string;
  price: string;
  mrp: string;
  stock_quantity: string;
  quantity: number;

  // Returned by the backend; optional for guest cart.
  line_total?: string;
}

export interface SavedCart {
  supermarket_id: number;
  items: CartItem[];
}