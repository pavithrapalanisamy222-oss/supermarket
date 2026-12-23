export default function Footer() {
  return (
    <footer className="bg-[#163E2B] py-12 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="text-2xl font-bold">
            Super<span className="text-[#B6E6A8]">Mart</span>
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-7 text-green-100/70">
            Your trusted destination for convenient online grocery shopping.
            Choose your supermarket and shop with ease.
          </p>
        </div>

        <div>
          <h3 className="font-bold">Quick Links</h3>
          <div className="mt-4 space-y-3 text-sm text-green-100/70">
            <p><a href="#" className="hover:text-white">Home</a></p>
            <p><a href="#supermarkets" className="hover:text-white">Supermarkets</a></p>
            <p><a href="#categories" className="hover:text-white">Categories</a></p>
            <p><a href="#products" className="hover:text-white">Products</a></p>
          </div>
        </div>

        <div>
          <h3 className="font-bold">Customer Support</h3>
          <div className="mt-4 space-y-3 text-sm text-green-100/70">
            <p>Contact Us</p>
            <p>Frequently Asked Questions</p>
            <p>Privacy Policy</p>
            <p>Terms &amp; Conditions</p>
          </div>
        </div>

        <div>
          <h3 className="font-bold">Contact Information</h3>
          <div className="mt-4 space-y-3 text-sm text-green-100/70">
            <p>support@supermart.example</p>
            <p>India</p>
            <p>Monday – Sunday</p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/15 px-5 pt-6 text-center text-xs text-green-100/60">
        © 2026 SuperMart. All rights reserved.
      </div>
    </footer>
  );
}