import { Leaf, ShieldCheck, Truck } from "lucide-react";

export default function Benefits() {
  return (
    <section id="benefits" className="bg-[#EDF5EA] py-14">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-3">
        <div className="text-center">
          <Leaf className="mx-auto text-green-700" size={34} />
          <h3 className="mt-3 font-bold">Fresh & Quality Products</h3>
          <p className="mt-2 text-sm text-gray-500">
            Quality grocery selections from your chosen supermarket.
          </p>
        </div>
        <div className="text-center">
          <Truck className="mx-auto text-green-700" size={34} />
          <h3 className="mt-3 font-bold">Convenient Delivery</h3>
          <p className="mt-2 text-sm text-gray-500">
            Convenient shopping and delivery options.
          </p>
        </div>
        <div className="text-center">
          <ShieldCheck className="mx-auto text-green-700" size={34} />
          <h3 className="mt-3 font-bold">Easy & Secure Shopping</h3>
          <p className="mt-2 text-sm text-gray-500">
            A simple and convenient shopping experience.
          </p>
        </div>
      </div>
    </section>
  );
}
