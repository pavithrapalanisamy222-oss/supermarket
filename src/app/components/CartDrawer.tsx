
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Clock,
  Trash2,
  ArrowRight,
  MapPin,
  ImageIcon,
} from "lucide-react";

import { getSupermarkets } from "@/lib/api";
import type { Supermarket } from "@/app/types/supermarket";
import type { CartItem } from "@/app/types/cart";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  cartItems: CartItem[];
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  selectedStore: number | null;
  deliveryLocation: string;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onIncrease,
  onDecrease,
  selectedStore,
  deliveryLocation,
}: CartDrawerProps) {
  const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);
const router = useRouter();
const { isAuthenticated, isLoading: authLoading } = useAuth();
  useEffect(() => {
    let active = true;

    getSupermarkets()
      .then((items) => {
        if (active) setSupermarkets(items);
      })
      .catch(() => {
        if (active) setSupermarkets([]);
      });

    return () => {
      active = false;
    };
  }, []); 

  const store = supermarkets.find(
    (item) => Number(item.id) === selectedStore
  );

  const itemCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  const deliveryFee =
    itemCount > 0 ? Number(store?.delivery_charge ?? 0) : 0;

  const grandTotal = subtotal + deliveryFee;
const handleCheckout = () => {
  if (cartItems.length === 0) return;

  if (selectedStore === null) {
    alert("Please select a supermarket before checkout.");
    return;
  }

  onClose();

  if (!isAuthenticated) {
    // Checkout page will handle phone OTP login.
    router.push("/checkout?login=true");
    return;
  }

  router.push("/checkout");
};
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-[100] bg-black/40 transition-opacity duration-300 ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      {/* Slide Drawer */}
      <aside
        className={`fixed right-0 top-0 z-[101] flex h-dvh w-full max-w-[460px] flex-col bg-[#F7F9F7] shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b bg-white px-5 py-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              My Cart
              <span className="ml-2 text-sm font-medium text-gray-500">
                ({itemCount} items)
              </span>
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {store?.name || "SuperMart"}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-full bg-gray-100 p-2 hover:bg-gray-200"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag size={65} className="text-gray-300" />

            <h3 className="mt-5 text-lg font-bold">
              Your cart is empty
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add your favourite groceries to get started.
            </p>

            <button
              onClick={onClose}
              className="mt-6 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Delivery information */}
            <div className="m-4 rounded-xl border border-green-100 bg-green-50 p-4">
              <div className="flex items-center gap-2 text-green-800">
                <Clock size={19} />

                <span className="font-semibold">
                  Delivery in {store?.delivery_time || "30–45 mins"}
                </span>
              </div>

              <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                <MapPin size={15} />
                {deliveryLocation || "Delivery location not set"}
              </div>
            </div>

            {/* Cart items */}
            <div className="flex-1 overflow-y-auto px-4 pb-5">
              <div className="rounded-xl border bg-white p-4">
                <h3 className="mb-4 font-bold">Your items</h3>

                <div className="space-y-5">
                  {cartItems.map((item) => {
                    const price = Number(item.price);
                    const lineTotal = price * item.quantity;
                    const hasDiscount = Number(item.mrp) > price;
                    const productId = String(item.product_id);

                    return (
                      <div
                        key={item.product_id}
                        className="flex items-center gap-3"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.product_name}
                            className="h-[76px] w-[76px] rounded-lg bg-gray-50 object-cover"
                          />
                        ) : (
                          <div className="flex h-[76px] w-[76px] items-center justify-center rounded-lg bg-gray-50">
                            <ImageIcon
                              size={28}
                              className="text-gray-300"
                            />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h4 className="line-clamp-2 text-sm font-semibold">
                            {item.product_name}
                          </h4>

                          <p className="mt-1 text-xs text-gray-500">
                            {item.unit_quantity} {item.unit}
                          </p>

                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-sm text-gray-500">
                              ₹{price.toFixed(2)}
                            </span>

                            {hasDiscount && (
                              <span className="text-xs text-gray-400 line-through">
                                ₹{Number(item.mrp).toFixed(2)}
                              </span>
                            )}
                          </div>

                          <p className="mt-1 font-bold text-gray-900">
                            ₹{lineTotal.toFixed(2)}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 rounded-lg bg-green-600 px-2 py-2 text-white">
                          <button
                            onClick={() => onDecrease(productId)}
                            aria-label="Decrease quantity"
                          >
                            {item.quantity === 1 ? (
                              <Trash2 size={15} />
                            ) : (
                              <Minus size={15} />
                            )}
                          </button>

                          <span className="text-sm font-semibold">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => onIncrease(productId)}
                            aria-label="Increase quantity"
                            disabled={
                              item.quantity >= Number(item.stock_quantity)
                            }
                            className="disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bill and checkout */}
            <div className="border-t bg-white p-5 shadow-[0_-5px_20px_rgba(0,0,0,0.04)]">
              <div className="space-y-3">
                <h3 className="font-bold">Bill Details</h3>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>Item total</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>Delivery fee</span>
                  <span>₹{deliveryFee.toFixed(2)}</span>
                </div>

                <div className="flex justify-between border-t pt-3 font-bold">
                  <span>Grand total</span>
                  <span className="text-lg text-green-700">
                    ₹{grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

             <button
  onClick={handleCheckout}
  disabled={authLoading || cartItems.length === 0}
  className="mt-5 flex w-full items-center justify-between rounded-xl bg-green-600 px-5 py-4 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
>
  <span>
    ₹{grandTotal.toFixed(2)}
    <span className="block text-xs font-normal text-green-100">
      Total amount
    </span>
  </span>

  <span className="flex items-center gap-2">
    Proceed to Checkout
    <ArrowRight size={19} />
  </span>
</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
