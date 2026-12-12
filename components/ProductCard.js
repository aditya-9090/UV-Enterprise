import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { FileText, ArrowRight, Eye, X, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import ProductIcon from "./ProductIcon";
import { getDocumentViewerUrl } from "@/lib/productsClient";
import { useSiteSettings } from "@/lib/siteSettingsContext";

export default function ProductCard({
  product,
  index = 0,
  isAdmin = false,
  onEdit = null,
  onDelete = null,
  onToggleActive = null,
  onToggleHome = null,
  isDeleting = false
}) {
  const { settings } = useSiteSettings();
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  useEffect(() => {
    if (!isDetailsOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsDetailsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDetailsOpen]);

  const hasPdf1 = product.pdf1Url || product.pdf1;
  const hasPdf2 = product.pdf2Url || product.pdf2;

  // Retrieve correct URL values
  const rawPdf1Href = product.pdf1Url || product.pdf1 || "#";
  const rawPdf2Href = product.pdf2Url || product.pdf2 || "#";

  // Determine if URL is a browser link or inline base64 data
  const isPdf1Base64 = typeof rawPdf1Href === "string" && rawPdf1Href.startsWith("data:");
  const isPdf2Base64 = typeof rawPdf2Href === "string" && rawPdf2Href.startsWith("data:");

  // Determine clean display text for PDFs (preferring Site Settings global labels when enabled)
  const defaultPdf1Label = settings.pdf1Label || "Technical Datasheet";
  const defaultPdf2Label = settings.pdf2Label || "Specification Drawing";
  const customPdf1Name =
    product.pdf1Name && !String(product.pdf1Name).toLowerCase().endsWith(".pdf")
      ? product.pdf1Name
      : "";
  const customPdf2Name =
    product.pdf2Name && !String(product.pdf2Name).toLowerCase().endsWith(".pdf")
      ? product.pdf2Name
      : "";

  const pdf1Text =
    settings.useGlobalPdfLabels !== false
      ? defaultPdf1Label
      : customPdf1Name || defaultPdf1Label;
  const pdf2Text =
    settings.useGlobalPdfLabels !== false
      ? defaultPdf2Label
      : customPdf2Name || defaultPdf2Label;

  const pdf1Href = getDocumentViewerUrl(rawPdf1Href, pdf1Text);
  const pdf2Href = getDocumentViewerUrl(rawPdf2Href, pdf2Text);

  const pdfItems = [
    {
      has: hasPdf1,
      href: pdf1Href,
      text: pdf1Text,
      isBase64: isPdf1Base64,
      downloadName: product.pdf1Name || "Datasheet.pdf",
      emptyLabel: "No Datasheet",
    },
    {
      has: hasPdf2,
      href: pdf2Href,
      text: pdf2Text,
      isBase64: isPdf2Base64,
      downloadName: product.pdf2Name || "Specification.pdf",
      emptyLabel: "No Drawing",
    },
  ];

  // Retrieve product image (local uploaded Base64 or standard asset url)
  const productImage = product.imageUrl || product.imageBase64 || product.image;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: (index % 4) * 0.1, ease: "easeOut" }}
        className={`glass-card rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden bg-white border shadow-sm ${
          product.isActive === false ? "opacity-60 border-dashed border-neutral-300" : "border-neutral-200"
        }`}
      >
        <div>
          {isAdmin && (
            <div className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                onClick={() => onToggleHome && onToggleHome(product)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${product.showOnHome !== false
                  ? "bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100"
                  : "bg-neutral-100 text-neutral-500 border-neutral-200 hover:bg-neutral-200"
                  }`}
                title="Click to toggle whether this product appears on the Home Page"
              >
                {product.showOnHome !== false ? "★ Home" : "☆ Hidden"}
              </button>
              <button
                type="button"
                onClick={() => onToggleActive && onToggleActive(product)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${product.isActive !== false
                  ? "bg-leaf-50 text-leaf-700 border-leaf-200 hover:bg-leaf-100"
                  : "bg-neutral-200 text-neutral-600 border-neutral-300 hover:bg-neutral-300"
                  }`}
                title="Click to toggle Active / Inactive"
              >
                {product.isActive !== false ? "● Active" : "○ Inactive"}
              </button>
            </div>
          )}

          {/* Schematic Image Container */}
          <div
            onClick={() => !isAdmin && setIsDetailsOpen(true)}
            className={`group w-full h-56 sm:h-64 border border-neutral-200 rounded-xl mb-5 flex items-center justify-center overflow-hidden shrink-0 relative ${
              productImage ? "bg-white p-1.5" : "bg-neutral-50 p-4"
            } ${!isAdmin ? "cursor-pointer" : ""}`}
          >
            <motion.div
              animate={productImage ? {} : { y: [0, -5, 0] }}
              transition={productImage ? {} : {
                duration: 4 + (index % 2) * 1.5,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-full h-full flex items-center justify-center"
            >
              {productImage ? (
                <img
                  src={productImage}
                  alt={product.name}
                  className="w-full h-full object-contain mx-auto rounded-lg group-hover:scale-[1.03] transition-transform duration-300"
                />
              ) : (
                <ProductIcon 
                  type={product.iconType} 
                  className={isAdmin ? "w-14 h-14 text-brand-500 stroke-current fill-none mx-auto" : "w-full h-36 text-brand-500 opacity-85 stroke-current fill-none mx-auto"} 
                />
              )}
            </motion.div>
          </div>

          {/* Details */}
          <div className="mb-4">
            <h3 className="text-lg font-bold text-neutral-900 mb-1 leading-tight">
              {product.name}
            </h3>
            {product.tagline && (
              <span className="text-xs text-leaf-600 uppercase font-bold tracking-wider block font-sans mb-1.5">
                {product.tagline}
              </span>
            )}
            <p className="text-xs text-neutral-500 line-clamp-3 leading-relaxed">
              {product.description}
            </p>
          </div>
        </div>

        <div>
          {/* Associated Files */}
          <div className="flex flex-col gap-2 mb-6">
            {pdfItems.map((pdf, idx) =>
              pdf.has ? (
                <a
                  key={idx}
                  href={pdf.href}
                  target={!pdf.isBase64 ? "_blank" : undefined}
                  download={pdf.isBase64 ? pdf.downloadName : undefined}
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 text-xs font-semibold text-neutral-700 hover:text-brand-600 transition-colors bg-neutral-50 py-2 px-3 rounded-xl border border-neutral-200"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <FileText className="w-4 h-4 text-brand-500 shrink-0" />
                    <span className="truncate">{pdf.text}</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white border border-neutral-200 text-neutral-500 shrink-0">
                    PDF
                  </span>
                </a>
              ) : (
                <span
                  key={idx}
                  className="text-xs text-neutral-400 font-sans italic bg-neutral-50 py-2 px-3 rounded-xl border border-neutral-200 block text-center"
                >
                  {pdf.emptyLabel}
                </span>
              )
            )}
          </div>

          {/* Action Panel */}
          {isAdmin ? (
            <div className="flex gap-2 mt-4 pt-4 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => onEdit && onEdit(product)}
                className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl border border-neutral-200 hover:border-brand-500 hover:bg-brand-50 text-brand-600 text-xs font-bold transition-all cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete && onDelete(product.id || product._id)}
                disabled={isDeleting}
                className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsDetailsOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 text-xs font-bold text-neutral-700 transition-all cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-brand-500" />
                <span>View Details</span>
              </button>
              <Link
                href={`/contact?product=${encodeURIComponent(product.name || "")}`}
                className="group flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-xs font-bold text-white shadow-xs transition-all"
              >
                <span>Inquire</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          )}
        </div>
      </motion.div>

      {/* Full Specifications Popup Modal */}
      {isDetailsOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onClick={() => setIsDetailsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200 flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-neutral-100 sticky top-0 bg-white z-10">
                <div className="min-w-0">
                  {product.tagline && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-leaf-600 block mb-1">
                      {product.tagline}
                    </span>
                  )}
                  <h3 className="text-xl font-extrabold text-neutral-900 leading-snug">
                    {product.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDetailsOpen(false)}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
                  aria-label="Close details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 flex flex-col gap-6">
                <div
                  className={`w-full h-72 sm:h-80 border border-neutral-200 rounded-xl flex items-center justify-center overflow-hidden ${
                    productImage ? "bg-white p-2" : "bg-neutral-50 p-4"
                  }`}
                >
                  {productImage ? (
                    <img
                      src={productImage}
                      alt={product.name}
                      className="w-full h-full object-contain rounded-lg"
                    />
                  ) : (
                    <ProductIcon
                      type={product.iconType}
                      className="w-40 h-40 text-brand-500 opacity-85 stroke-current fill-none"
                    />
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    Full Technical Specifications & Description
                  </h4>
                  <p className="text-sm text-neutral-700 whitespace-pre-wrap leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    Technical Documents
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {pdfItems.map((pdf, idx) =>
                      pdf.has ? (
                        <a
                          key={idx}
                          href={pdf.href}
                          target={!pdf.isBase64 ? "_blank" : undefined}
                          download={pdf.isBase64 ? pdf.downloadName : undefined}
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 text-xs font-semibold text-neutral-700 hover:text-brand-600 hover:border-brand-500 transition-colors bg-neutral-50 py-2.5 px-3.5 rounded-xl border border-neutral-200"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-brand-500 shrink-0" />
                            <span className="truncate">{pdf.text}</span>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                        </a>
                      ) : (
                        <span
                          key={idx}
                          className="text-xs text-neutral-400 italic bg-neutral-50 py-2.5 px-3.5 rounded-xl border border-neutral-200 text-center"
                        >
                          {pdf.emptyLabel}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsDetailsOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-bold text-neutral-700 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <Link
                  href={`/contact?product=${encodeURIComponent(product.name || "")}`}
                  onClick={() => setIsDetailsOpen(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <span>Inquire Item</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
