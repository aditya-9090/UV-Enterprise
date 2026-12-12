import { useState, useEffect } from "react";
import Head from "next/head";
import { Search } from "lucide-react";
import AmbientGlow from "@/components/AmbientGlow";
import PageHero from "@/components/PageHero";
import ProductCard from "@/components/ProductCard";
import TechTicker from "@/components/TechTicker";
import { fetchProductsWithFallback } from "@/lib/productsClient";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    fetchProductsWithFallback()
      .then((data) => {
        if (!ignore) {
          setProducts(data);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const filteredProducts = products
    .filter((product) => product.isActive !== false)
    .filter((product) => {
      const query = searchQuery.toLowerCase();
      return (
        (product.name && product.name.toLowerCase().includes(query)) ||
        (product.tagline && product.tagline.toLowerCase().includes(query)) ||
        (product.description && product.description.toLowerCase().includes(query))
      );
    });

  return (
    <>
      <Head>
        <title>Switchgear, Panels &amp; Transformer Spares Catalogue | BRM Power Electricals Services</title>
        <meta
          name="description"
          content="Browse BRM Power Electricals Services' range of MV Vacuum Contactors up to 24 kV 1000 A, Closing & Tripping Coils, Electrical Panels, MSEDCL Metering Cubicles, and Transformer Spares."
        />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white min-h-[90vh]">
        {/* Reusable Ambient Glow */}
        <AmbientGlow />

        {/* Continuous Tech Ticker */}
        <div className="w-full border-b border-neutral-100 z-20 relative">
          <TechTicker />
        </div>

        {/* Page Hero */}
        <PageHero
          badge="Product Catalog"
          title={
            <>
              MV &amp; HV Switchgear <span className="text-gradient">Portfolio</span>
            </>
          }
          description="Explore our manufactured MV Vacuum Contactors (up to 24 kV, 1000 A), Closing &amp; Tripping Coils, PCC/MCC/APFC Panels, MSEDCL Metering Cubicles, and transformer spares."
        />

        {/* Search & Filter Header */}
        <section className="w-full max-w-7xl mx-auto px-6 pt-10 pb-4 relative z-10">
          <div className="max-w-md mx-auto relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-neutral-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search components by name, rating, or specs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 rounded-xl text-neutral-800 text-sm shadow-xs transition-all focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-semibold text-neutral-400 hover:text-neutral-600 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Products Grid */}
        <section className="w-full max-w-7xl mx-auto px-6 pb-20 md:pb-28 relative z-10">
          {!loading && (
            <div className="flex items-center justify-between mb-6 text-xs text-neutral-500 font-medium">
              <span>
                Showing <strong className="text-neutral-800">{filteredProducts.length}</strong>{" "}
                {filteredProducts.length === 1 ? "component" : "components"}
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-brand-600 font-bold hover:underline cursor-pointer"
                >
                  Reset Search
                </button>
              )}
            </div>
          )}

          {loading && products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
              <div className="w-8 h-8 rounded-full border-4 border-brand-500 border-t-transparent animate-spin mb-4" />
              <p className="text-sm">Loading product catalogue...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product, i) => (
                <ProductCard key={product._id || product.id} product={product} index={i} />
              ))}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="text-center py-14 px-6 bg-neutral-50 border border-dashed border-neutral-200 rounded-2xl max-w-3xl mx-auto">
              <p className="text-neutral-500 text-sm italic">
                No products found matching &quot;{searchQuery}&quot;.
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-4 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Clear Search
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
