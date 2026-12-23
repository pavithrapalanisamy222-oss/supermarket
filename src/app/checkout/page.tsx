
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Plus,
  ShoppingBag,
  CheckCircle2,
  Loader2,
  Wallet,
} from "lucide-react";

import Header from "@/app/components/Header";
import LoginModal from "@/app/components/LoginModal";

import { useAuth } from "@/app/context/AuthContext";

import {
  getCart,
  getAddresses,
  getSupermarkets,
  createAddress,
  placeOrder,
  type ApiCart,
  type CustomerAddress,
  type AddressInput,
} from "@/lib/api";

import type { Supermarket } from "@/app/types/supermarket";

const ACCESS_TOKEN_KEY = "supermart_access";

const emptyAddress: AddressInput = {
  label: "Home",
  recipient_name: "",
  phone_number: "",
  address_line_1: "",
  address_line_2: "",
  landmark: "",
  city: "",
  state: "",
  postal_code: "",
  is_default: false,
};

export default function CheckoutPage() {
  const router = useRouter();

  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [loginOpen, setLoginOpen] = useState(false);

  const [cart, setCart] = useState<ApiCart | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [supermarkets, setSupermarkets] = useState<Supermarket[]>([]);

  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] =
    useState<AddressInput>(emptyAddress);

  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [error, setError] = useState("");

  const [order, setOrder] = useState<any>(null);

  // Open OTP login when customer is not authenticated.
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLoginOpen(true);
    }
  }, [authLoading, isAuthenticated]);

  // Load checkout information after authentication.
  useEffect(() => {
    if (authLoading || !isAuthenticated) return;

    let active = true;

    async function loadCheckoutData() {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem(ACCESS_TOKEN_KEY);

        if (!token) {
          throw new Error("Please log in to continue.");
        }

        const [cartData, addressData, storeData] = await Promise.all([
          getCart(token),
          getAddresses(token),
          getSupermarkets(),
        ]);

        if (!active) return;

        setCart(cartData);
        setAddresses(addressData);
        setSupermarkets(storeData);

        const defaultAddress = addressData.find(
          (address) => address.is_default
        );

        setSelectedAddress(
          defaultAddress?.id ?? addressData[0]?.id ?? null
        );

        if (cartData.supermarket === null) {
          setError("Please select a supermarket before checkout.");
        }

        if (cartData.items.length === 0) {
          setError("Your cart is empty. Please add products first.");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load checkout information."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCheckoutData();

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated]);

  const selectedStore = supermarkets.find(
    (store) => Number(store.id) === cart?.supermarket
  );

  const subtotal = Number(cart?.subtotal ?? 0);

  const deliveryFee =
    cart && cart.items.length > 0
      ? Number(selectedStore?.delivery_charge ?? 0)
      : 0;

  const grandTotal = subtotal + deliveryFee;

  // Save a new delivery address.
  const handleAddAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const token = localStorage.getItem(ACCESS_TOKEN_KEY);

    if (!token) {
      setError("Please log in again.");
      return;
    }

    try {
      setSavingAddress(true);
      setError("");

      const newAddress = await createAddress(token, {
        ...addressForm,
        is_default: addresses.length === 0 || addressForm.is_default,
      });

      setAddresses((previous) => [...previous, newAddress]);
      setSelectedAddress(newAddress.id);

      setShowAddressForm(false);
      setAddressForm(emptyAddress);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save delivery address."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  // Place order using Cash on Delivery.
  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      setError("Please select a delivery address.");
      return;
    }

    if (!cart || cart.items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const token = localStorage.getItem(ACCESS_TOKEN_KEY);

    if (!token) {
      setLoginOpen(true);
      return;
    }

    try {
      setPlacingOrder(true);
      setError("");

      const response = await placeOrder(token, {
        address_id: selectedAddress,
      });

      setOrder(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to place your order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-green-600" size={32} />
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#F8FAF6]">
        <LoginModal
          isOpen={loginOpen}
          onClose={() => {
            setLoginOpen(false);
            router.push("/");
          }}
        />

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
          <ShoppingBag size={55} className="text-green-600" />

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Login required
          </h1>

          <p className="mt-2 text-gray-500">
            Please verify your mobile number to continue checkout.
          </p>

          <button
            onClick={() => setLoginOpen(true)}
            className="mt-6 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white"
          >
            Login with mobile number
          </button>
        </div>
      </main>
    );
  }

  // Order confirmation.
  if (order) {
    return (
      <main className="min-h-screen bg-[#F8FAF6] px-5 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border bg-white p-8 text-center shadow-sm">
          <CheckCircle2
            size={65}
            className="mx-auto text-green-600"
          />

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Order placed successfully!
          </h1>

          <p className="mt-2 text-gray-500">
            Thank you for shopping with SuperMart.
          </p>

          <div className="mt-7 rounded-xl bg-green-50 p-5 text-left">
            <p className="text-sm text-gray-500">Order number</p>

            <p className="mt-1 font-bold text-green-800">
              {order.order_number ?? order.id ?? "Confirmed"}
            </p>

            <div className="mt-4 flex justify-between text-sm">
              <span>Order total</span>
              <strong>
                ₹{Number(order.total_amount ?? grandTotal).toFixed(2)}
              </strong>
            </div>

            <div className="mt-3 flex justify-between text-sm">
              <span>Payment method</span>
              <strong>Cash on Delivery</strong>
            </div>

            <div className="mt-3 flex justify-between text-sm">
              <span>Order status</span>
              <strong className="capitalize">
                {order.status ?? "Placed"}
              </strong>
            </div>
          </div>

          <button
            onClick={() => router.push("/")}
            className="mt-7 w-full rounded-xl bg-green-600 px-5 py-4 font-semibold text-white hover:bg-green-700"
          >
            Continue Shopping
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAF6] text-[#193B2A]">
      <Header
        cart={{}}
        cartItems={[]}
        onIncrease={() => {}}
        onDecrease={() => {}}
        selectedStore={cart?.supermarket ?? null}
        onStoreChange={() => {}}
        deliveryLocation="Delivery address"
        supermarkets={supermarkets}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <button
          onClick={() => router.push("/")}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-green-700"
        >
          <ArrowLeft size={17} />
          Continue shopping
        </button>

        <h1 className="text-3xl font-bold text-gray-900">
          Checkout
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Complete your delivery details and place your order.
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-green-600" size={32} />
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
            {/* Delivery address */}
            <section className="space-y-6">
              <div className="rounded-2xl border bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Delivery address
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Where should we deliver your groceries?
                    </p>
                  </div>

                  <MapPin className="text-green-600" size={25} />
                </div>

                {addresses.length === 0 && !showAddressForm && (
                  <p className="mt-6 text-sm text-gray-500">
                    You haven't added a delivery address yet.
                  </p>
                )}

                <div className="mt-5 space-y-3">
                  {addresses.map((address) => (
                    <button
                      key={address.id}
                      onClick={() => setSelectedAddress(address.id)}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        selectedAddress === address.id
                          ? "border-green-600 bg-green-50"
                          : "border-gray-200 hover:border-green-300"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          checked={selectedAddress === address.id}
                          readOnly
                          className="mt-1 accent-green-600"
                        />

                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="text-gray-900">
                              {address.label}
                            </strong>

                            {address.is_default && (
                              <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                                Default
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-sm font-medium text-gray-800">
                            {address.recipient_name} · {address.phone_number}
                          </p>

                          <p className="mt-1 text-sm leading-6 text-gray-500">
                            {address.address_line_1}
                            {address.address_line_2
                              ? `, ${address.address_line_2}`
                              : ""}
                            {address.landmark
                              ? `, ${address.landmark}`
                              : ""}
                            , {address.city}, {address.state} -{" "}
                            {address.postal_code}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="mt-5 flex items-center gap-2 font-semibold text-green-700 hover:text-green-800"
                >
                  <Plus size={19} />
                  {showAddressForm ? "Cancel" : "Add a new address"}
                </button>

                {showAddressForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="mt-6 space-y-4 border-t pt-6"
                  >
                    <h3 className="font-bold text-gray-900">
                      New delivery address
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <input
                        required
                        placeholder="Address label (Home / Work)"
                        value={addressForm.label}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            label: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />

                      <input
                        required
                        placeholder="Recipient name"
                        value={addressForm.recipient_name}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            recipient_name: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />

                      <input
                        required
                        type="tel"
                        placeholder="Phone number"
                        value={addressForm.phone_number}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            phone_number: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />

                      <input
                        required
                        placeholder="House / Street address"
                        value={addressForm.address_line_1}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            address_line_1: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />

                      <input
                        placeholder="Apartment / Area (optional)"
                        value={addressForm.address_line_2}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            address_line_2: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />

                      <input
                        placeholder="Landmark (optional)"
                        value={addressForm.landmark}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            landmark: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />

                      <input
                        required
                        placeholder="City"
                        value={addressForm.city}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            city: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />

                      <input
                        required
                        placeholder="State"
                        value={addressForm.state}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            state: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />

                      <input
                        required
                        placeholder="Postal code"
                        value={addressForm.postal_code}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            postal_code: e.target.value,
                          })
                        }
                        className="rounded-lg border px-4 py-3 text-sm"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={addressForm.is_default}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            is_default: e.target.checked,
                          })
                        }
                        className="accent-green-600"
                      />
                      Set as default address
                    </label>

                    <button
                      type="submit"
                      disabled={savingAddress}
                      className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
                    >
                      {savingAddress ? "Saving..." : "Save address"}
                    </button>
                  </form>
                )}
              </div>

              {/* Payment */}
              <div className="rounded-2xl border bg-white p-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Payment method
                </h2>

                <div className="mt-5 flex items-center gap-4 rounded-xl border border-green-600 bg-green-50 p-4">
                  <Wallet className="text-green-700" size={26} />

                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      Cash on Delivery
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Pay when your groceries arrive.
                    </p>
                  </div>

                  <CheckCircle2 className="text-green-600" />
                </div>
              </div>
            </section>

            {/* Order summary */}
            <aside className="h-fit rounded-2xl border bg-white p-6">
              <h2 className="text-xl font-bold text-gray-900">
                Order summary
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {selectedStore?.name ?? "Selected supermarket"}
              </p>

              <div className="mt-6 space-y-4">
                {cart?.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.product_name}
                        className="h-14 w-14 rounded-lg bg-gray-50 object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100">
                        <ShoppingBag className="text-gray-400" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {item.product_name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.quantity} × ₹{Number(item.price).toFixed(2)}
                      </p>
                    </div>

                    <strong className="text-sm text-gray-900">
                      ₹{Number(item.line_total).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t pt-5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Item subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Delivery charge</span>
                  <span>₹{deliveryFee.toFixed(2)}</span>
                </div>

                <div className="flex justify-between border-t pt-4 text-base font-bold text-gray-900">
                  <span>Grand total</span>
                  <span className="text-green-700">
                    ₹{grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={
                  placingOrder ||
                  !cart ||
                  cart.items.length === 0 ||
                  !selectedAddress ||
                  !cart.supermarket
                }
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-4 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {placingOrder ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Placing order...
                  </>
                ) : (
                  <>
                    Place Order · ₹{grandTotal.toFixed(2)}
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs text-gray-500">
                Your order will be placed with Cash on Delivery.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
