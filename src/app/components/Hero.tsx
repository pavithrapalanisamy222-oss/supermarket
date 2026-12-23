"use client";

import {
  ArrowRight,
  Leaf,
  ShieldCheck,
  Truck,
  ShoppingBasket,
  Clock,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import type { Supermarket } from "@/app/types/supermarket";

interface HeroProps {
  selectedStore: Supermarket | null;
}

type Banner = {
  title: string;
  highlight: string;
  description: string;
  label: string;
  image: string;
};

const storeBanners: Record<string, Banner> = {
  freshmart: {
    title: "A little fresher.",
    highlight: "A lot healthier.",
    description:
      "Discover handpicked fresh produce and quality groceries, selected with care for your everyday needs.",
    label: "FRESHNESS, DELIVERED",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200",
  },
  dailyneeds: {
    title: "Everything you need.",
    highlight: "Every single day.",
    description:
      "Your everyday grocery essentials, carefully selected and conveniently delivered to your doorstep.",
    label: "YOUR EVERYDAY STORE",
    image: "https://images.unsplash.com/photo-1543168256-418811576931?w=1200",
  },
  greenbasket: {
    title: "Naturally fresh.",
    highlight: "Simply better.",
    description:
      "Bring home fresh produce and quality grocery essentials for a healthier everyday lifestyle.",
    label: "GOODNESS IN EVERY BASKET",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200",
  },
};

const defaultBanner: Banner = {
  title: "Good food.",
  highlight: "Better everyday living.",
  description:
    "Discover quality groceries, farm-fresh produce and everyday essentials, all in one place.",
  label: "A FRESHER WAY TO SHOP",
  image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200",
};

const EASE = [0.22, 1, 0.36, 1] as const;

/** Splits text into words, each sliding up from behind a mask. */
function RevealWords({
  text,
  className,
  reduce,
}: {
  text: string;
  className?: string;
  reduce: boolean | null;
}) {
  const word: Variants = {
    hidden: reduce ? { opacity: 0 } : { y: "115%" },
    visible: reduce
      ? { opacity: 1 }
      : { y: 0, transition: { duration: 0.75, ease: EASE } },
  };
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className="mr-[0.25em] inline-block overflow-hidden pb-[0.12em] align-bottom"
        >
          <motion.span variants={word} className="inline-block">
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default function Hero({ selectedStore }: HeroProps) {
  const reduce = useReducedMotion();

  const storeKey = selectedStore?.name.toLowerCase().replace(/[^a-z]/g, "");
  const banner = (storeKey ? storeBanners[storeKey] : undefined) ?? defaultBanner;

  /* One orchestrated entrance: parent staggers every child. */
  const container: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: reduce ? 0 : 0.1, delayChildren: 0.1 },
    },
  };
  const fadeUp: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.65, ease: EASE },
    },
  };

  /* Mouse parallax / tilt on the image (desktop pointer only). */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18 });
  const sy = useSpring(my, { stiffness: 70, damping: 18 });
  const rotateY = useTransform(sx, [-0.5, 0.5], reduce ? [0, 0] : [-5, 5]);
  const rotateX = useTransform(sy, [-0.5, 0.5], reduce ? [0, 0] : [4, -4]);
  const badgeX = useTransform(sx, (v) => (reduce ? 0 : v * -36));
  const badgeY = useTransform(sy, (v) => (reduce ? 0 : v * -28));
  const basketX = useTransform(sx, (v) => (reduce ? 0 : v * 30));
  const basketY = useTransform(sy, (v) => (reduce ? 0 : v * 24));

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section className="mx-auto w-full max-w-[1440px] px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="relative isolate overflow-hidden rounded-[24px] bg-[#F3F5E9] sm:rounded-[30px]">
        {/* Decorative rotating rings */}
        <motion.div
          aria-hidden="true"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-dashed border-[#C9D9BE]"
        />
        <motion.div
          aria-hidden="true"
          animate={reduce ? undefined : { rotate: -360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute -right-12 -top-20 h-60 w-60 rounded-full border border-[#D8E4D0]"
        />
        {/* Soft glow behind the copy */}
        <motion.div
          aria-hidden="true"
          animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#DCEBC8] blur-3xl"
        />

        <div className="relative grid items-center lg:grid-cols-2">
          {/* LEFT CONTENT */}
          <motion.div
            key={storeKey ?? "default"}
            variants={container}
            initial="hidden"
            animate="visible"
            className="relative z-10 px-6 pb-5 pt-9 sm:px-10 sm:pb-8 sm:pt-12 lg:px-14 lg:py-16"
          >
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-[#D9E4D2] bg-white/80 px-3 py-2 backdrop-blur-sm sm:px-4"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E6F0DF]">
                <Leaf size={14} className="text-[#477A48]" />
              </span>
              <span className="text-[10px] font-bold tracking-[0.16em] text-[#477A48] sm:text-xs">
                {banner.label}
              </span>
            </motion.div>

            <h1 className="mt-6 max-w-xl font-serif text-[38px] font-medium leading-[1.12] tracking-tight text-[#183D2B] sm:mt-8 sm:text-5xl lg:text-[60px]">
              <RevealWords text={banner.title} reduce={reduce} />
              <span className="mt-1 block italic text-[#668B4E]">
                <RevealWords text={banner.highlight} reduce={reduce} />
              </span>
            </h1>

            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-md text-sm leading-7 text-[#687568] sm:text-base"
            >
              {selectedStore
                ? `Discover quality groceries and everyday favourites from ${selectedStore.name}.`
                : banner.description}
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-7 flex flex-wrap items-center gap-4 sm:mt-8"
            >
              <motion.a
                href="#products"
                whileHover={reduce ? undefined : { y: -4, scale: 1.02 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-xl bg-[#1D4932] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#1D4932]/20 transition-colors hover:bg-[#28603F] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#9CC78A] sm:px-6 sm:py-4"
              >
                {/* shine sweep on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/20 opacity-0 transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100"
                />
                <span className="relative">Explore products</span>
                <ArrowRight
                  size={17}
                  className="relative transition-transform duration-300 group-hover:translate-x-1"
                />
              </motion.a>

              <div className="flex items-center gap-2 text-xs font-medium text-[#526B53]">
                <ShieldCheck size={18} className="text-[#668B4E]" />
                Quality you can trust
              </div>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#DDE5D5] pt-5 sm:mt-10 sm:gap-x-7 sm:pt-6"
            >
              <div className="flex items-center gap-2">
                <Leaf size={17} className="text-[#668B4E]" />
                <span className="text-xs font-medium text-[#526B53]">Fresh selections</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck size={18} className="text-[#668B4E]" />
                <span className="text-xs font-medium text-[#526B53]">Home delivery</span>
              </div>
            </motion.div>
          </motion.div>

          {/* RIGHT IMAGE */}
          <div
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            className="relative h-[250px] px-3 pb-3 sm:h-[350px] sm:px-5 sm:pb-5 lg:h-full lg:min-h-[490px] lg:py-5 lg:pl-0 lg:pr-5 [perspective:1200px]"
          >
            <motion.div
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              className="relative h-full w-full"
            >
              {/* Image reveals with a wipe, crossfades when the store changes */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={banner.image + (selectedStore?.id ?? "default")}
                  initial={{ clipPath: "inset(0 0 100% 0 round 25px)", opacity: 0.6 }}
                  animate={{ clipPath: "inset(0 0 0% 0 round 25px)", opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ duration: reduce ? 0 : 1, ease: EASE }}
                  className="relative h-full w-full overflow-hidden rounded-[20px] sm:rounded-[25px]"
                >
                  <motion.img
                    src={banner.image}
                    alt={`${selectedStore?.name ?? "SuperMart"} fresh groceries`}
                    animate={reduce ? undefined : { scale: [1.04, 1.1, 1.04] }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#142E1D]/60 via-transparent to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7">
                    <p className="text-[9px] font-semibold tracking-[0.2em] text-white/80 sm:text-[10px]">
                      THE SUPERMART EXPERIENCE
                    </p>
                    <p className="mt-1 font-serif text-xl italic text-white sm:text-2xl">
                      Freshness in every choice.
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Floating freshness badge (parallax + bob) */}
            <motion.div
              style={{ x: badgeX, y: badgeY }}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9, duration: 0.6, ease: EASE }}
              className="absolute -left-1 top-7 sm:-left-7 sm:top-12"
            >
              <motion.div
                animate={reduce ? undefined : { y: [0, -9, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-3 py-3 shadow-xl backdrop-blur-md sm:px-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E9F2E3]">
                  <Leaf size={20} className="text-[#477A48]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#183D2B]">Fresh choices</p>
                  <p className="mt-0.5 text-[10px] text-[#788575]">Selected with care</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Delivery card with live pulse */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.6, ease: EASE }}
              className="absolute -bottom-1 left-6 hidden items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md sm:flex lg:-left-6 lg:bottom-14"
            >
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#1D4932] text-white">
                <Clock size={18} />
                {!reduce && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border-2 border-[#668B4E]"
                    animate={{ scale: [1, 1.5], opacity: [0.7, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
              </span>
              <div>
                <p className="text-xs font-bold text-[#183D2B]">Fast delivery</p>
                <p className="mt-0.5 text-[10px] text-[#788575]">To your doorstep</p>
              </div>
            </motion.div>

            {/* Rotating text seal */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 160, damping: 14, delay: 1.3 }}
              className="absolute right-4 top-4 hidden h-24 w-24 sm:block lg:right-9 lg:top-9"
            >
              <motion.svg
                viewBox="0 0 100 100"
                className="h-full w-full rounded-full bg-[#1D4932] p-1 text-[#DCEBC8]"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              >
                <defs>
                  <path id="seal" d="M50,50 m-34,0 a34,34 0 1,1 68,0 a34,34 0 1,1 -68,0" />
                </defs>
                <text fontSize="9.5" fontWeight="600" letterSpacing="2.4" fill="currentColor">
                  <textPath href="#seal">FRESH • LOCAL • DAILY • FRESH • LOCAL •</textPath>
                </text>
                <g transform="translate(38 38)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" />
                  <path d="M2 21c0-3 1.9-5.4 5.1-6" />
                </g>
              </motion.svg>
            </motion.div>

            {/* Floating basket icon */}
            <motion.div
              style={{ x: basketX, y: basketY }}
              className="absolute bottom-7 right-5 sm:bottom-10 sm:right-9"
            >
              <motion.div
                animate={reduce ? undefined : { y: [0, 8, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/60 bg-white/90 text-[#477A48] shadow-lg backdrop-blur-md sm:h-14 sm:w-14"
              >
                <ShoppingBasket size={24} />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}