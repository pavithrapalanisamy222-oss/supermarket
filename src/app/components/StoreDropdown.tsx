
"use client";

import { useState } from "react";
import { MapPin, ChevronDown, Check } from "lucide-react";
import type { Supermarket } from "@/app/types/supermarket";

interface StoreDropdownProps {
  supermarkets: Supermarket[];
  selectedStore: number | null;
  onStoreChange: (storeId: number) => void;
}

export default function StoreDropdown({
  supermarkets,
  selectedStore,
  onStoreChange,
  
}: StoreDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentStore = supermarkets.find(
    (store) => store.id === selectedStore
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-left hover:bg-gray-50"
      >
        <MapPin size={18} className="text-green-600" />

        <div>
          <p className="text-xs text-gray-500">Delivering from</p>
          <p className="text-sm font-semibold">
            {currentStore?.name ?? "Select store"}
          </p>
          <p className="text-xs text-gray-500">
            {currentStore?.location ?? ""}
          </p>
        </div>

        <ChevronDown size={16} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border bg-white p-2 shadow-xl">
          {supermarkets.map((store) => (
            <button
              type="button"
              key={store.id}
              onClick={() => {
                onStoreChange(store.id);
                setIsOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-lg p-3 text-left hover:bg-green-50"
            >
              <div>
                <p className="font-semibold">{store.name}</p>
                <p className="text-xs text-gray-500">
                  {store.location}
                </p>
                <p className="text-xs text-gray-500">
                  Delivery: {store.delivery_time}
                </p>
              </div>

              {selectedStore === store.id && (
                <Check size={18} className="text-green-600" />
              )}
            </button>
          ))}

          {supermarkets.length === 0 && (
            <p className="p-3 text-sm text-gray-500">
              No supermarkets available.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
