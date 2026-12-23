
import type { Supermarket } from "@/app/types/supermarket";
import type { HomePageData } from "@/app/types/home";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

// -----------------------------
// Common API helper
// -----------------------------

async function authenticatedFetch(
  endpoint: string,
  token: string,
  options: RequestInit = {}
) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    throw new Error(
      errorData?.detail ||
        errorData?.message ||
        `API request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// -----------------------------
// Supermarkets
// -----------------------------

export async function getSupermarkets(): Promise<Supermarket[]> {
  const response = await fetch(`${API_BASE_URL}/supermarkets/`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch supermarkets.");
  }

  return response.json();
}

// -----------------------------
// Homepage
// -----------------------------

export async function getHomePage(
  supermarketId: number
): Promise<HomePageData> {
  if (!Number.isInteger(supermarketId)) {
    throw new Error("Invalid supermarket ID");
  }

  const response = await fetch(
    `${API_BASE_URL}/home/?supermarket=${supermarketId}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error(`Homepage API error: ${response.status}`);
  }

  return response.json();
}

// -----------------------------
// Cart types
// -----------------------------

export interface ApiCartItem {
  id: number;
  product_id: number;
  product_name: string;
  image: string | null;
  unit: string;
  unit_quantity: string;
  price: string;
  mrp: string;
  stock_quantity: string;
  quantity: number;
  line_total: string;
}

export interface ApiCart {
  id?: number;
  supermarket: number | null;
  items: ApiCartItem[];
  subtotal: string;
  item_count: number;
}

// -----------------------------
// Cart APIs
// -----------------------------

export async function getCart(token: string): Promise<ApiCart> {
  return authenticatedFetch("/cart/", token);
}

export async function addCartItem(
  token: string,
  productId: number,
  supermarketId: number,
  quantity: number
) {
  return authenticatedFetch("/cart/add/", token, {
    method: "POST",
    body: JSON.stringify({
      product_id: productId,
      supermarket_id: supermarketId,
      quantity,
    }),
  });
}

export async function updateCartItem(
  token: string,
  itemId: number,
  quantity: number
) {
  return authenticatedFetch(`/cart/items/${itemId}/`, token, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(
  token: string,
  itemId: number
) {
  return authenticatedFetch(`/cart/items/${itemId}/remove/`, token, {
    method: "DELETE",
  });
}

export async function clearCart(token: string) {
  return authenticatedFetch("/cart/clear/", token, {
    method: "DELETE",
  });
}

// -----------------------------
// Customer address types
// -----------------------------

export interface CustomerAddress {
  id: number;
  label: string;
  recipient_name: string;
  phone_number: string;
  address_line_1: string;
  address_line_2: string;
  landmark: string;
  city: string;
  state: string;
  postal_code: string;
  is_default: boolean;
  created_at: string;
}

export type AddressInput = Omit<
  CustomerAddress,
  "id" | "created_at"
>;

// -----------------------------
// Customer address APIs
// -----------------------------

export async function getAddresses(
  token: string
): Promise<CustomerAddress[]> {
  return authenticatedFetch("/auth/addresses/", token);
}

export async function createAddress(
  token: string,
  address: AddressInput
): Promise<CustomerAddress> {
  return authenticatedFetch("/auth/addresses/", token, {
    method: "POST",
    body: JSON.stringify(address),
  });
}

export async function updateAddress(
  token: string,
  addressId: number,
  address: Partial<AddressInput>
): Promise<CustomerAddress> {
  return authenticatedFetch(`/auth/addresses/${addressId}/`, token, {
    method: "PATCH",
    body: JSON.stringify(address),
  });
}

export async function deleteAddress(
  token: string,
  addressId: number
) {
  return authenticatedFetch(`/auth/addresses/${addressId}/`, token, {
    method: "DELETE",
  });
}

// -----------------------------
// Checkout / Orders
// -----------------------------

export interface CheckoutInput {
  address_id: number;
  notes?: string;
}

export async function placeOrder(
  token: string,
  checkoutData: CheckoutInput
) {
  return authenticatedFetch("/orders/checkout/", token, {
    method: "POST",
    body: JSON.stringify(checkoutData),
  });
}

// -----------------------------
// Customer orders
// -----------------------------

export async function getMyOrders(token: string) {
  return authenticatedFetch("/orders/my-orders/", token);
}

export async function getOrder(
  token: string,
  orderId: number
) {
  return authenticatedFetch(`/orders/${orderId}/`, token);
}
