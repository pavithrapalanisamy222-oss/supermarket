"use client";

import { Search } from "lucide-react";

interface SearchBarProps {
  search: string;
  onSearchChange: (value: string) => void;
}

export default function SearchBar({
  search,
  onSearchChange,
}: SearchBarProps) {
  return (
    <section className="flex w-full max-w-lg items-center gap-3 ">
      <div className="flex items-center gap-3 rounded-2xl border border-green-100 bg-white px-5 py-4 shadow-sm">
        <Search className="text-green-600" size={22} />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search for fruits, vegetables, groceries..."
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>
    </section>
  );
}
