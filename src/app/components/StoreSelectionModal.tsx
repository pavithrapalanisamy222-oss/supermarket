

"use client";

import { useState } from "react";
import {
  MapPin,
  Clock,
  Star,
  Store,
  ArrowRight,
  X,
  CheckCircle2,
} from "lucide-react";

import { Supermarket } from "@/app/data/supermarkets";

import {  LocateFixed } from "lucide-react";
interface StoreSelectionModalProps {
  supermarkets: Supermarket[];
  onClose: (storeId: number) => void;
}

export default function StoreSelectionModal({
  supermarkets,
  onClose,
}: StoreSelectionModalProps) {
  const [selectedStore, setSelectedStore] = useState<string | null>(null);
const [deliveryLocation, setDeliveryLocation] = useState("");
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm">

      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl md:p-9">

        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
            <Store size={28} />
          </div>

          <h2 className="mt-4 text-2xl font-bold text-gray-900 md:text-3xl">
            Choose Your Supermarket
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">
            Select your preferred supermarket to explore its
            products, prices and exclusive offers.
          </p>
        </div>
{/* <div className="mb-6 rounded-2xl border border-gray-200 p-4">
  <h3 className="mb-2 font-semibold text-gray-900">
    Where should we deliver?
  </h3>

  <p className="mb-3 text-sm text-gray-500">
    Enter your area or PIN code to find supermarkets.
  </p>

  <div className="flex items-center gap-2 rounded-xl border p-3">
    <MapPin className="text-green-600" size={20} />

    <input
      type="text"
      value={deliveryLocation}
      onChange={(e) => setDeliveryLocation(e.target.value)}
      placeholder="Enter area, city or PIN code"
      className="w-full outline-none text-sm"
    />
  </div>
</div> */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {supermarkets.map((store) => {
            const isSelected = selectedStore === store.id;

            return (
              <button
                key={store.id}
                type="button"
                disabled={!store.isOpen}
                onClick={() => setSelectedStore(store.id)}
                className={`group overflow-hidden rounded-2xl border-2 text-left transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  isSelected
                    ? "border-green-600 bg-green-50"
                    : "border-gray-100 bg-white"
                }`}
              >
                <div className="relative h-36">
                  <img
                    src={store.image}
                    alt={store.name}
                    className="h-full w-full object-cover"
                  />

                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-700">
                    {store.is_active ? "Open" : "Closed"}
                  </span>

                  {isSelected && (
                    <span className="absolute right-3 top-3 rounded-full bg-green-600 p-1.5 text-white">
                      <CheckCircle2 size={17} />
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-gray-900">
                      {store.name}
                    </h3>

                    <span className="flex items-center gap-1 text-xs font-semibold">
                      <Star size={13} className="fill-yellow-400 text-yellow-400" />
                      {store.rating}
                    </span>
                  </div>

                  <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                    <MapPin size={14} />
                    {store.address}
                  </p>

                  <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                    <Clock size={14} />
                    {store.delivery_time}
                  </p>

                  <div className="mt-4 border-t border-gray-100 pt-3">
                    <p className={`text-center text-sm font-semibold ${
                      isSelected ? "text-green-700" : "text-gray-500"
                    }`}>
                      {isSelected ? "Selected Store" : "Select This Store"}
                    </p>
                  </div>

                
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row">
          <p className="text-xs text-gray-400">
            Please select a supermarket to continue shopping.
          </p>

          <button
            disabled={!selectedStore}
            onClick={() => selectedStore && onClose(Number(selectedStore))}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-green-700 px-8 py-3.5 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300 sm:w-auto"
          >
            Continue Shopping
            <ArrowRight size={18} />
          </button>
        </div>

      </div>
    </div>
  );
}
