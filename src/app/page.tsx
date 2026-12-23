
"use client";

import { useEffect, useRef, useState } from "react";

import StoreSelectionModal from "@/app/components/StoreSelectionModal";
import Header from "@/app/components/Header";
import Hero from "@/app/components/Hero";
import CategorySection from "@/app/components/CategorySection";
import FeaturedProducts from "@/app/components/FeaturedProducts";
import Benefits from "@/app/components/Benefits";
import Footer from "@/app/components/Footer";

import type { Supermarket } from "@/app/types/supermarket";
import type { HomePageData, HomeProduct } from "@/app/types/home";
import type { CartItem, SavedCart } from "@/app/types/cart";

import {
  getHomePage,
  getSupermarkets,
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
} from "@/lib/api";

import { useAuth } from "@/app/context/AuthContext";

const CART_STORAGE_KEY = "supermart_guest_cart";
const ACCESS_TOKEN_KEY = "supermart_access";

export default function Home() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const search = "";
  const [showStoreModal, setShowStoreModal] = useState(true);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);
  const [isCartSyncing, setIsCartSyncing] = useState(false);

 const cartSyncPromise = useRef<Promise<CartItem[]> | null>(null);

  const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);
  const [selectedStore, setSelectedStore] = useState<number | null>(null);
  const [isLoadingStores, setIsLoadingStores] = useState(true);
  const [storeError, setStoreError] = useState<string | null>(null);

  const [homeData, setHomeData] = useState<HomePageData | null>(null);
  const [isLoadingHome, setIsLoadingHome] = useState(true);
  const [homeError, setHomeError] = useState<string | null>(null);

  const currentStore =
    supermarkets.find((store) => store.id === selectedStore) ?? null;

  const cart: Record<string, number> = Object.fromEntries(
    cartItems.map((item) => [
      String(item.product_id),
      item.quantity,
    ])
  );

  const headerSupermarkets = supermarkets.map((store) => ({
    ...store,
    id: String(store.id),
    description: "",
    minimumOrder: 0,
    deliveryCharge: 0,
    isOpen: true,
  }));

  // Convert backend cart items into frontend CartItem format.
  const convertBackendCart = (items: Awaited<ReturnType<typeof getCart>>["items"]): CartItem[] =>
    items.map((item) => ({
      id: item.id,
      product_id: item.product_id,
      product_name: item.product_name,
      image: item.image,
      unit: item.unit,
      unit_quantity: item.unit_quantity,
      price: item.price,
      mrp: item.mrp,
      stock_quantity: item.stock_quantity,
      quantity: item.quantity,
      line_total: item.line_total,
    }));

  // Restore guest cart.
  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);

        if (saved) {
          const parsed: SavedCart = JSON.parse(saved);

          if (Array.isArray(parsed.items)) {
            setCartItems(parsed.items);
          }
        }
      } catch (error) {
        console.error("Unable to restore guest cart:", error);
        localStorage.removeItem(CART_STORAGE_KEY);
      } finally {
        setIsCartLoaded(true);
      }
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, []);

  // Save cart only for guest customers.
  useEffect(() => {
    if (!isCartLoaded || authLoading || isAuthenticated) return;

    if (!selectedStore || cartItems.length === 0) {
      localStorage.removeItem(CART_STORAGE_KEY);
      return;
    }

    const savedCart: SavedCart = {
      supermarket_id: selectedStore,
      items: cartItems,
    };

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(savedCart)
    );
  }, [
    cartItems,
    selectedStore,
    isCartLoaded,
    isAuthenticated,
    authLoading,
  ]);

  // Fetch supermarkets.
  useEffect(() => {
    let active = true;

    async function fetchStores() {
      try {
        setIsLoadingStores(true);
        setStoreError(null);

        const data = await getSupermarkets();

        if (!active) return;

        const validStores = data.filter(
          (store) => Number.isInteger(store.id) && store.id > 0
        );

        setSupermarkets(validStores);

        setSelectedStore((current) => {
          if (
            current !== null &&
            validStores.some((store) => store.id === current)
          ) {
            return current;
          }

          return validStores.length > 0 ? validStores[0].id : null;
        });

        if (validStores.length === 0) {
          setIsLoadingHome(false);
        }
      } catch (error) {
        console.error("Supermarket API error:", error);

        if (active) {
          setStoreError("Unable to load supermarkets. Please try again.");
          setIsLoadingHome(false);
        }
      } finally {
        if (active) setIsLoadingStores(false);
      }
    }

    fetchStores();

    return () => {
      active = false;
    };
  }, []);

  // Fetch homepage data for selected supermarket.
  useEffect(() => {
    if (selectedStore === null) return;

    let active = true;
    const storeId = selectedStore;

    async function fetchHomePageData() {
      try {
        setIsLoadingHome(true);
        setHomeError(null);

        const data = await getHomePage(storeId);

        if (active) setHomeData(data);
      } catch (error) {
        console.error("Homepage API error:", error);

        if (active) {
          setHomeError(
            error instanceof Error
              ? error.message
              : "Failed to load homepage data."
          );
        }
      } finally {
        if (active) setIsLoadingHome(false);
      }
    }

    fetchHomePageData();

    return () => {
      active = false;
    };
  }, [selectedStore]);

  // Synchronize guest cart with backend after login.
 
  // Synchronize guest cart with backend after login.
  useEffect(() => {
    if (
      !isCartLoaded ||
      authLoading ||
      !isAuthenticated ||
      selectedStore === null
    ) {
      return;
    }

    const token = localStorage.getItem(ACCESS_TOKEN_KEY);

    if (!token) return;

    const authToken = token;
    const storeId = selectedStore;

    let cancelled = false;

    // Reuse the same promise if React runs this effect again.
    if (!cartSyncPromise.current) {
      cartSyncPromise.current = (async (): Promise<CartItem[]> => {
        const saved = localStorage.getItem(CART_STORAGE_KEY);

        let guestItems: CartItem[] = [];

        if (saved) {
          const parsed: SavedCart = JSON.parse(saved);

          if (Array.isArray(parsed.items)) {
            guestItems = parsed.items;
          }
        }

        // Always fetch the latest backend cart.
        let backendCart = await getCart(authToken);

        for (const guestItem of guestItems) {
          const existingItem = backendCart.items.find(
            (item) => item.product_id === guestItem.product_id
          );

          if (existingItem) {
            const stock = Number(existingItem.stock_quantity);

            const mergedQuantity = Math.min(
              existingItem.quantity + guestItem.quantity,
              stock
            );

            if (mergedQuantity > existingItem.quantity) {
              await updateCartItem(
                authToken,
                existingItem.id,
                mergedQuantity
              );
            }
          } else {
            await addCartItem(
              authToken,
              guestItem.product_id,
              storeId,
              guestItem.quantity
            );
          }

          // Confirm the backend operation before removing this guest item.
          backendCart = await getCart(authToken);

          const remainingItems = guestItems.filter(
            (item) => item.product_id !== guestItem.product_id
          );

          if (remainingItems.length > 0) {
            localStorage.setItem(
              CART_STORAGE_KEY,
              JSON.stringify({
                supermarket_id: storeId,
                items: remainingItems,
              } satisfies SavedCart)
            );
          } else {
            localStorage.removeItem(CART_STORAGE_KEY);
          }

          guestItems = remainingItems;
        }

        const finalCart = await getCart(authToken);

        return convertBackendCart(finalCart.items);
      })();
    }

    const syncPromise = cartSyncPromise.current;

    setIsCartSyncing(true);

    syncPromise
      .then((items) => {
        if (!cancelled) {
          setCartItems(items);
        }
      })
      .catch(async (error) => {
        console.error("Cart synchronization failed:", error);

        try {
          const backendCart = await getCart(authToken);

          if (!cancelled) {
            const backendItems = convertBackendCart(backendCart.items);

            // Keep unsynchronized guest products visible.
            const saved = localStorage.getItem(CART_STORAGE_KEY);
            const parsed: SavedCart | null = saved
              ? JSON.parse(saved)
              : null;

            const unsynchronizedItems = (parsed?.items ?? []).filter(
              (guestItem) =>
                !backendItems.some(
                  (backendItem) =>
                    backendItem.product_id === guestItem.product_id
                )
            );

            setCartItems([...backendItems, ...unsynchronizedItems]);
          }
        } catch (refreshError) {
          console.error("Unable to refresh backend cart:", refreshError);
        }

        // Allow a future attempt after a failed synchronization.
        cartSyncPromise.current = null;
      })
      .finally(() => {
        if (!cancelled) {
          setIsCartSyncing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    isCartLoaded,
    authLoading,
    isAuthenticated,
    selectedStore,
  ]);


  // Add product.
  const addToCart = async (product: HomeProduct) => {
    const productId = product.id;
    const stock = Number(product.stock_quantity);

    if (stock <= 0) return;

    if (isAuthenticated) {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);

      if (!token || selectedStore === null || isCartSyncing) return;
      const authToken = token;
      const storeId = selectedStore;

      try {
        await addCartItem(authToken, productId, storeId, 1);

        const updatedCart = await getCart(authToken);
        setCartItems(convertBackendCart(updatedCart.items));
      } catch (error) {
        console.error("Unable to add product to backend cart:", error);
        alert(error instanceof Error ? error.message : "Unable to add product.");
      }

      return;
    }

    const newItem: CartItem = {
      product_id: productId,
      product_name: product.name,
      image: product.image,
      unit: product.unit,
      unit_quantity: product.unit_quantity,
      price: product.selling_price,
      mrp: product.mrp,
      stock_quantity: product.stock_quantity,
      quantity: 1,
    };

    setCartItems((previous) => {
      const existing = previous.find(
        (item) => item.product_id === productId
      );

      if (existing) {
        if (existing.quantity >= stock) return previous;

        return previous.map((item) =>
          item.product_id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, newItem];
    });
  };

  // Increase product quantity.
  const increaseQuantity = async (productId: string) => {
    const item = cartItems.find(
      (cartItem) => String(cartItem.product_id) === productId
    );

    if (!item) return;

    const stock = Number(item.stock_quantity);

    if (item.quantity >= stock) return;

    if (isAuthenticated && item.id) {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);

      if (!token) return;
      const authToken = token;

      try {
        await updateCartItem(authToken, item.id, item.quantity + 1);

        const updatedCart = await getCart(authToken);
        setCartItems(convertBackendCart(updatedCart.items));
      } catch (error) {
        console.error("Unable to increase cart quantity:", error);
        alert(error instanceof Error ? error.message : "Unable to update cart.");
      }

      return;
    }

    setCartItems((previous) =>
      previous.map((cartItem) =>
        String(cartItem.product_id) === productId
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      )
    );
  };

  // Decrease quantity or remove product.
  const decreaseQuantity = async (productId: string) => {
    const item = cartItems.find(
      (cartItem) => String(cartItem.product_id) === productId
    );

    if (!item) return;

    const newQuantity = item.quantity - 1;

    if (isAuthenticated && item.id) {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);

      if (!token) return;
      const authToken = token;

      try {
        if (newQuantity <= 0) {
          await removeCartItem(authToken, item.id);
        } else {
          await updateCartItem(authToken, item.id, newQuantity);
        }

        const updatedCart = await getCart(authToken);
        setCartItems(convertBackendCart(updatedCart.items));
      } catch (error) {
        console.error("Unable to decrease cart quantity:", error);
        alert(error instanceof Error ? error.message : "Unable to update cart.");
      }

      return;
    }

    setCartItems((previous) =>
      previous
        .map((cartItem) =>
          String(cartItem.product_id) === productId
            ? { ...cartItem, quantity: cartItem.quantity - 1 }
            : cartItem
        )
        .filter((cartItem) => cartItem.quantity > 0)
    );
  };

  // Change supermarket without clearing cart.
  const handleStoreChange = (storeId: number) => {
    setSelectedStore(storeId);
  };

  return (
    <main className="min-h-screen bg-[#F8FAF6] text-[#193B2A]">
      {isLoadingStores && (
        <div className="px-4 py-3 text-center text-sm text-gray-600">
          Loading supermarkets...
        </div>
      )}

      {storeError && (
        <div className="px-4 py-3 text-center text-sm text-red-600">
          {storeError}
          <button
            onClick={() => window.location.reload()}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {isCartSyncing && (
        <div className="bg-green-50 px-4 py-2 text-center text-sm text-green-800">
          Syncing your cart...
        </div>
      )}

      {showStoreModal && supermarkets.length > 0 && (
        <StoreSelectionModal
          supermarkets={headerSupermarkets}
          onClose={(storeId) => {
            handleStoreChange(Number(storeId));
            setShowStoreModal(false);
          }}
        />
      )}

      <Header
        cart={cart}
        cartItems={cartItems}
        onIncrease={increaseQuantity}
        onDecrease={decreaseQuantity}
        selectedStore={selectedStore}
        onStoreChange={handleStoreChange}
        deliveryLocation="123 Main St, City, Country"
        supermarkets={supermarkets}
      />

      <Hero selectedStore={currentStore} />

      {isLoadingHome && (
        <div className="py-12 text-center text-gray-500">
          Loading categories and products...
        </div>
      )}

      {homeError && (
        <div className="mx-auto max-w-7xl px-5 py-8 text-center text-red-600">
          {homeError}
          <button
            onClick={() => window.location.reload()}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoadingHome && homeData && (
        <CategorySection categories={homeData.quick_categories} />
      )}

      {!isLoadingHome && homeData && (
        <FeaturedProducts
          categorySections={homeData.category_sections}
          search={search}
          cart={cart}
          onAdd={addToCart}
          onIncrease={increaseQuantity}
          onDecrease={decreaseQuantity}
        />
      )}

      <Benefits />
      <Footer />
    </main>
  );
}
