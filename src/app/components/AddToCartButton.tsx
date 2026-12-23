"use client";

import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface AddToCartButtonProps {
  quantity: number;
  onAdd: () => void;
  onIncrease: () => void;
  onDecrease: () => void;
}

export default function AddToCartButton({
  quantity,
  onAdd,
  onIncrease,
  onDecrease,
}: AddToCartButtonProps) {
  const reduce = useReducedMotion();

  const hover = reduce ? undefined : { y: -4, scale: 1.02 };
  const tap = reduce ? undefined : { scale: 0.97 };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {quantity === 0 ? (
        <motion.button
          key="add"
          type="button"
          onClick={onAdd}
          whileHover={hover}
          whileTap={tap}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.18 }}
          className="group relative w-full overflow-hidden rounded-lg border border-green-600
          px-3 py-2 font-semibold text-green-700 transition-colors
          hover:bg-green-600 hover:text-white
          focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-300"
        >
          {/* shine sweep on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12
            bg-white/30 opacity-0 transition-all duration-700
            group-hover:left-[130%] group-hover:opacity-100"
          />
          <span className="relative">Add to Cart</span>
        </motion.button>
      ) : (
        <motion.div
          key="stepper"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.18 }}
          whileHover={hover}
          className="flex w-full items-center justify-between
          rounded-lg bg-green-600 px-3 py-2 text-white shadow-lg shadow-green-600/20"
        >
          <motion.button
            type="button"
            onClick={onDecrease}
            aria-label="Decrease quantity"
            whileTap={tap}
            className="rounded-md p-1 transition-colors hover:bg-white/20
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Minus size={17} />
          </motion.button>

          {/* number slides up whenever the quantity changes */}
          <span className="relative inline-flex h-6 min-w-6 items-center justify-center overflow-hidden font-semibold">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={quantity}
                initial={{ y: reduce ? 0 : 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: reduce ? 0 : -14, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="inline-block"
              >
                {quantity}
              </motion.span>
            </AnimatePresence>
          </span>

          <motion.button
            type="button"
            onClick={onIncrease}
            aria-label="Increase quantity"
            whileTap={tap}
            className="rounded-md p-1 transition-colors hover:bg-white/20
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Plus size={17} />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}