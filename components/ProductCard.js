import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import ProductIcon from "./ProductIcon";
import { getDocumentViewerUrl } from "@/lib/productsClient";

export default function ProductCard({ 
  product, 
  index = 0, 
  isAdmin = false, 
  onEdit = null, 
  onDelete = null, 
  onToggleActive = null,
  isDeleting = false 
}) {
  const hasPdf1 = product.pdf1Url || product.pdf1;
  const hasPdf2 = product.pdf2Url || product.pdf2;

  // Retrieve correct URL values
  const rawPdf1Href = product.pdf1Url || product.pdf1 || "#";
  const rawPdf2Href = product.pdf2Url || product.pdf2 || "#";

  // Determine if URL is a browser link or inline base64 data
  const isPdf1Base64 = typeof rawPdf1Href === "string" && rawPdf1Href.startsWith("data:");
  const isPdf2Base64 = typeof rawPdf2Href === "string" && rawPdf2Href.startsWith("data:");

  // Determine correct display text for PDF
  const pdf1Text = product.pdf1Name || (typeof product.pdf1 === 'string' && !product.pdf1.startsWith('http') ? product.pdf1 : "Datasheet (PDF)");
  const pdf2Text = product.pdf2Name || (typeof product.pdf2 === 'string' && !product.pdf2.startsWith('http') ? product.pdf2 : "Specification (PDF)");

  const pdf1Href = getDocumentViewerUrl(rawPdf1Href, pdf1Text);
  const pdf2Href = getDocumentViewerUrl(rawPdf2Href, pdf2Text);

  // Retrieve product image (local uploaded Base64 or standard asset url)
  const productImage = product.imageUrl || product.imageBase64 || product.image;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.1, ease: "easeOut" }}
      className={`glass-card rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden bg-white border shadow-sm ${
        product.isActive === false ? "opacity-60 border-dashed border-slate-300" : "border-slate-200"
      }`}
    >
      <div>
        {/* Schematic Image Container */}
        <div className="w-full h-40 bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 flex items-center justify-center overflow-hidden shrink-0 relative">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onToggleActive && onToggleActive(product)}
              className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer z-10 ${
                product.isActive !== false
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                  : "bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300"
              }`}
              title="Click to toggle Active / Inactive"
            >
              {product.isActive !== false ? "● Active" : "○ Inactive"}
            </button>
          )}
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
                className="w-full h-full object-contain mx-auto rounded-lg"
              />
            ) : (
              <ProductIcon 
                type={product.iconType} 
                className={isAdmin ? "w-12 h-12 text-blue-600 stroke-current fill-none mx-auto" : "w-full h-32 text-blue-600 opacity-85 stroke-current fill-none mx-auto"} 
              />
            )}
          </motion.div>
        </div>

        {/* Details */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900 mb-1 leading-tight">
            {product.name}
          </h3>
          {product.tagline && (
            <span className="text-xs text-blue-600 uppercase font-bold tracking-wider block font-sans mb-1.5">
              {product.tagline}
            </span>
          )}
          <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
            {product.description}
          </p>
        </div>
      </div>

      <div>
        {/* Associated Files */}
        <div className="flex flex-col gap-2 mb-6">
          {hasPdf1 ? (
            <a
              href={pdf1Href}
              target={!isPdf1Base64 ? "_blank" : undefined}
              download={isPdf1Base64 ? (product.pdf1Name || "Datasheet.pdf") : undefined}
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors bg-slate-50 py-2 px-3 rounded-xl border border-slate-200"
            >
              <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="truncate">{pdf1Text}</span>
            </a>
          ) : (
            <span className="text-xs text-slate-400 font-sans italic bg-slate-50 py-2 px-3 rounded-xl border border-slate-200 block text-center">
              No Datasheet
            </span>
          )}
          
          {hasPdf2 ? (
            <a
              href={pdf2Href}
              target={!isPdf2Base64 ? "_blank" : undefined}
              download={isPdf2Base64 ? (product.pdf2Name || "Specification.pdf") : undefined}
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors bg-slate-50 py-2 px-3 rounded-xl border border-slate-200"
            >
              <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="truncate">{pdf2Text}</span>
            </a>
          ) : (
            <span className="text-xs text-slate-400 font-sans italic bg-slate-50 py-2 px-3 rounded-xl border border-slate-200 block text-center">
              No Drawing
            </span>
          )}
        </div>

        {/* Action Panel */}
        {isAdmin ? (
          <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
            <button
              onClick={() => onEdit && onEdit(product)}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl border border-slate-200 hover:border-blue-600 hover:bg-blue-50 text-blue-600 text-xs font-bold transition-all cursor-pointer"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete && onDelete(product.id || product._id)}
              disabled={isDeleting}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        ) : (
          <Link
            href="/contact"
            className="group w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 border-slate-300 hover:border-blue-600 hover:bg-blue-50 text-xs font-bold text-blue-600 transition-all duration-200"
          >
            <span>Inquire Item</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}
      </div>
    </motion.div>
  );
}
