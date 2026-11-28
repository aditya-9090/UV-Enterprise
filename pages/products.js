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
        <title>Transformer Parts & Cores Catalogue | UV Enterprise</title>
        <meta
          name="description"
          content="Browse our catalog of high-voltage bushings, vacuum contactors, current transformers, and molded case circuit breakers."
        />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white min-h-[90vh]">
        {/* Reusable Ambient Glow */}
        <AmbientGlow />

        {/* Continuous Tech Ticker */}
        <div className="w-full border-b border-slate-100 z-20 relative">
          <TechTicker />
        </div>

        {/* Page Hero */}
        <PageHero
          badge="Product Catalog"
          title={
            <>
              Engineered Power <span className="text-gradient">Components</span>
            </>
          }
          description="Browse our precision-manufactured transformer parts, contactors, and switchgear. All components include downloadable technical sheets and dimension specifications."
        />

        {/* Search & Filter Header */}
        <section className="w-full max-w-7xl mx-auto px-6 pt-10 pb-4 relative z-10">
          <div className="max-w-md mx-auto relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search components by name, rating, or specs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl text-slate-800 text-sm shadow-xs transition-all focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Products Grid */}
        <section className="w-full max-w-7xl mx-auto px-6 pb-20 md:pb-28 relative z-10">
          {!loading && (
            <div className="flex items-center justify-between mb-6 text-xs text-slate-500 font-medium">
              <span>
                Showing <strong className="text-slate-800">{filteredProducts.length}</strong>{" "}
                {filteredProducts.length === 1 ? "component" : "components"}
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  Reset Search
                </button>
              )}
            </div>
          )}

          {loading && products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <div className="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mb-4" />
              <p className="text-sm">Loading product catalogue...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {filteredProducts.map((product, i) => (
                <ProductCard key={product._id || product.id} product={product} index={i} />
              ))}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="text-center py-14 px-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl max-w-3xl mx-auto">
              <p className="text-slate-500 text-sm italic">
                No products found matching &quot;{searchQuery}&quot;.
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-colors"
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
