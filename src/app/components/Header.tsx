
"use client";

import { useState } from "react";
import { Leaf, Menu, ShoppingCart, UserRound, X } from "lucide-react";

import StoreDropdown from "@/app/components/StoreDropdown";
import SearchBar from "./SearchBar";
import CartDrawer from "@/app/components/CartDrawer";
import LoginModal from "@/app/components/LoginModal";

import type { Supermarket } from "@/app/types/supermarket";
import type { CartItem } from "@/app/types/cart";

import { useAuth } from "@/app/context/AuthContext";

interface HeaderProps {
  cart: Record<string, number>;
  cartItems: CartItem[];
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  selectedStore: number | null;
  onStoreChange: (storeId: number) => void;
  deliveryLocation: string;
  supermarkets: Supermarket[];
}

export default function Header({
  supermarkets,
  selectedStore,
  deliveryLocation,
  onStoreChange,
  cart,
  cartItems,
  onIncrease,
  onDecrease,
}: HeaderProps) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [search, setSearch] = useState("");

  const { user, isAuthenticated, isLoading, logout } = useAuth();

  const totalCartItems = Object.values(cart).reduce(
    (total, quantity) => total + quantity,
    0
  );

  return (
    <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <a href="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-[#16834A] p-2 text-white">
            <Leaf size={25} />
          </div>

          <span className="text-2xl font-bold tracking-tight">
            Super<span className="text-[#16834A]">Mart</span>
          </span>
        </a>

        <StoreDropdown
          supermarkets={supermarkets}
          selectedStore={selectedStore}
          onStoreChange={onStoreChange}
        />

        <SearchBar
          search={search}
          onSearchChange={setSearch}
        />

        <nav className="hidden items-center gap-8 text-sm font-medium md:flex" />

        <div className="hidden items-center gap-4 md:flex">
          {!isLoading &&
            (isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-700">
                  {user?.full_name || "My Account"}
                </span>

                <button
                  onClick={logout}
                  className="rounded-xl border border-green-600 px-4 py-2 text-green-700 hover:bg-green-50"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-white hover:bg-green-700"
              >
                <UserRound size={19} />
                Login
              </button>
            ))}

          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 rounded-xl border px-4 py-2 hover:border-green-600"
          >
            <ShoppingCart size={21} />
            <span className="font-semibold">Cart</span>

            {totalCartItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs text-white">
                {totalCartItems}
              </span>
            )}
          </button>
        </div>

        <button
          className="md:hidden"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </div>

      {mobileMenu && (
        <nav className="flex flex-col gap-4 border-t border-green-100 bg-white p-5 md:hidden">
          <a href="#" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#supermarkets" onClick={() => setMobileMenu(false)}>Supermarkets</a>
          <a href="#categories" onClick={() => setMobileMenu(false)}>Categories</a>
          <a href="#products" onClick={() => setMobileMenu(false)}>Products</a>

          <button
            onClick={() => {
              setCartOpen(true);
              setMobileMenu(false);
            }}
            className="flex items-center gap-2 text-left font-semibold text-green-700"
          >
            <ShoppingCart size={20} />
            Cart ({totalCartItems})
          </button>

          {!isLoading && !isAuthenticated && (
            <button
              onClick={() => {
                setLoginOpen(true);
                setMobileMenu(false);
              }}
              className="flex items-center gap-2 text-left font-semibold text-green-700"
            >
              <UserRound size={20} />
              Login
            </button>
          )}

          {!isLoading && isAuthenticated && (
            <button
              onClick={logout}
              className="text-left font-semibold text-green-700"
            >
              Logout
            </button>
          )}
        </nav>
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        cartItems={cartItems}
        onIncrease={onIncrease}
        onDecrease={onDecrease}
        selectedStore={selectedStore}
        deliveryLocation={deliveryLocation}
      />

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
      />
    </header>
  );
}
