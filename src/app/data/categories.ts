import {
  Apple,
  Carrot,
  Milk,
  Wheat,
  CakeSlice,
  Coffee,
  Sparkles,
  House,
} from "lucide-react";

export const categories = [
  {
    id: "fruits",
    name: "Fruits",
    description: "Fresh and juicy",
    icon: Apple,
    color: "bg-orange-50 text-orange-600",
  },
  {
    id: "vegetables",
    name: "Vegetables",
    description: "Farm fresh",
    icon: Carrot,
    color: "bg-green-50 text-green-600",
  },
  {
    id: "dairy",
    name: "Dairy",
    description: "Daily essentials",
    icon: Milk,
    color: "bg-blue-50 text-blue-600",
  },
  {
    id: "groceries",
    name: "Groceries",
    description: "Kitchen staples",
    icon: Wheat,
    color: "bg-yellow-50 text-yellow-700",
  },
  {
    id: "bakery",
    name: "Bakery",
    description: "Freshly baked",
    icon: CakeSlice,
    color: "bg-pink-50 text-pink-600",
  },
  {
    id: "beverages",
    name: "Beverages",
    description: "Refresh yourself",
    icon: Coffee,
    color: "bg-purple-50 text-purple-600",
  },
  {
    id: "personal-care",
    name: "Personal Care",
    description: "Everyday care",
    icon: Sparkles,
    color: "bg-rose-50 text-rose-600",
  },
  {
    id: "household",
    name: "Household",
    description: "Home essentials",
    icon: House,
    color: "bg-teal-50 text-teal-600",
  },
];