import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { CheckCircle, AlertCircle, Upload, X, Plus, Search, FileText, ExternalLink } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import ProductCard from "@/components/ProductCard";
import fallbackProducts from "@/data/products.json";
import { getDocumentViewerUrl } from "@/lib/productsClient";
import { useSiteSettings } from "@/lib/siteSettingsContext";

const generateLocalProductId = () => `custom-${Date.now()}`;

export default function AddProduct() {
  const router = useRouter();
  const { settings } = useSiteSettings();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    tagline: "",
    description: "",
    imageName: "",
    pdf1Name: "",
    pdf2Name: "",
    pdf1Label: "Technical Datasheet",
    pdf2Label: "Specification Drawing",
    showOnHome: true,
  });

  const [files, setFiles] = useState({
    image: null,
    pdf1: null,
    pdf2: null,
  });
  const [imagePreview, setImagePreview] = useState("");
  const [pdfUrls, setPdfUrls] = useState({ pdf1: "", pdf2: "" });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isDeleting, setIsDeleting] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredProducts = products.filter((product) => {
    if (statusFilter === "active" && product.isActive === false) return false;
    if (statusFilter === "inactive" && product.isActive !== false) return false;
    if (statusFilter === "home" && (product.isActive === false || product.showOnHome === false)) return false;
    if (statusFilter === "hidden" && product.showOnHome !== false) return false;

    const query = searchQuery.toLowerCase();
    return (
      product.name.toLowerCase().includes(query) ||
      (product.tagline && product.tagline.toLowerCase().includes(query)) ||
      product.description.toLowerCase().includes(query)
    );
  });

  const catalogCounts = {
    all: products.length,
    active: products.filter((p) => p.isActive !== false).length,
    home: products.filter((p) => p.isActive !== false && p.showOnHome !== false).length,
    hidden: products.filter((p) => p.showOnHome === false).length,
    inactive: products.filter((p) => p.isActive === false).length,
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setProducts(json.data);
        localStorage.setItem("uv_custom_products", JSON.stringify(json.data));
        return;
      }
    } catch (err) {
      console.warn("Could not load from /api/products, using fallback cache:", err);
    }

    try {
      const stored = localStorage.getItem("uv_custom_products");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
          return;
        }
      }
    } catch {
      // ignore parse errors
    }

    setProducts(fallbackProducts);
    localStorage.setItem("uv_custom_products", JSON.stringify(fallbackProducts));
  };

  // Authentication check & initial load
  useEffect(() => {
    let ignore = false;
    const auth = sessionStorage.getItem("admin_auth");
    if (auth !== "true") {
      router.push("/admin");
      return;
    }

    queueMicrotask(() => {
      if (!ignore) {
        setIsAuthenticated(true);
      }
    });

    const loadInitial = async () => {
      try {
        const res = await fetch("/api/products");
        const json = await res.json();
        if (!ignore && json.success && Array.isArray(json.data) && json.data.length > 0) {
          setProducts(json.data);
          localStorage.setItem("uv_custom_products", JSON.stringify(json.data));
          return;
        }
      } catch (err) {
        console.warn("Could not load from /api/products, using fallback cache:", err);
      }

      if (!ignore) {
        try {
          const stored = localStorage.getItem("uv_custom_products");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setProducts(parsed);
              return;
            }
          }
        } catch {
          // ignore parse errors
        }

        setProducts(fallbackProducts);
        localStorage.setItem("uv_custom_products", JSON.stringify(fallbackProducts));
      }
    };

    loadInitial();

    return () => {
      ignore = true;
    };
  }, [router]);



  const MAX_FILE_SIZE = 10 * 1024 * 1024;

  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getExistingPdfUrl = (product, key) => {
    const val = product?.[`${key}Url`] || product?.[key] || "";
    if (typeof val !== "string" || (!val.startsWith("http") && !val.startsWith("data:"))) {
      return "";
    }
    return getDocumentViewerUrl(val, product?.[`${key}Name`] || "");
  };

  const blobUrlsRef = useRef({ image: "", pdf1: "", pdf2: "" });

  const updateImagePreview = (nextPreview) => {
    if (blobUrlsRef.current.image) {
      URL.revokeObjectURL(blobUrlsRef.current.image);
    }
    blobUrlsRef.current.image = nextPreview.startsWith("blob:") ? nextPreview : "";
    setImagePreview(nextPreview);
  };

  const updatePdfUrl = (key, nextUrl) => {
    if (blobUrlsRef.current[key]) {
      URL.revokeObjectURL(blobUrlsRef.current[key]);
    }
    blobUrlsRef.current[key] = nextUrl.startsWith("blob:") ? nextUrl : "";
    setPdfUrls((prev) => ({ ...prev, [key]: nextUrl }));
  };

  const resetAllPreviews = () => {
    updateImagePreview("");
    updatePdfUrl("pdf1", "");
    updatePdfUrl("pdf2", "");
  };

  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      Object.values(urls).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFiles((prev) => ({ ...prev, image: file }));
      setFormData((prev) => ({ ...prev, imageName: file.name }));
      if (file.type.startsWith("image/")) {
        updateImagePreview(URL.createObjectURL(file));
      } else {
        updateImagePreview("");
      }
    }
  };

  const handlePdfChange = (key, e) => {
    const file = e.target.files[0];
    if (file) {
      setFiles((prev) => ({ ...prev, [key]: file }));
      setFormData((prev) => ({ ...prev, [`${key}Name`]: file.name }));
      updatePdfUrl(key, URL.createObjectURL(file));
    }
  };

  const handleClearPdf = (key, inputId) => {
    const inputEl = document.getElementById(inputId);
    if (inputEl) inputEl.value = "";
    setFiles((prev) => ({ ...prev, [key]: null }));

    if (editingProduct) {
      const fallbackLabel = key === "pdf1" ? "Existing Datasheet" : "Existing Specification";
      const existingName =
        editingProduct[`${key}Name`] ||
        (editingProduct[key] && !editingProduct[key].startsWith("http") ? editingProduct[key] : fallbackLabel);
      setFormData((prev) => ({ ...prev, [`${key}Name`]: existingName }));
      updatePdfUrl(key, getExistingPdfUrl(editingProduct, key));
    } else {
      setFormData((prev) => ({ ...prev, [`${key}Name`]: "" }));
      updatePdfUrl(key, "");
    }
  };

  const readAsDataURL = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setSubmitError("");
    setFormData({
      name: product.name,
      tagline: product.tagline || "",
      description: product.description,
      imageName: product.imageUrl || product.image ? "Existing Asset (Will preserve if not replaced)" : "",
      pdf1Name: product.pdf1Name || (product.pdf1 && !product.pdf1.startsWith("http") ? product.pdf1 : "Existing Datasheet"),
      pdf2Name: product.pdf2Name || (product.pdf2 && !product.pdf2.startsWith("http") ? product.pdf2 : "Existing Specification"),
      pdf1Label: product.pdf1Name || "Technical Datasheet",
      pdf2Label: product.pdf2Name || "Specification Drawing",
      showOnHome: product.showOnHome !== false,
    });
    setFiles({
      image: null,
      pdf1: null,
      pdf2: null,
    });
    updateImagePreview(product.imageUrl || product.imageBase64 || product.image || "");
    updatePdfUrl("pdf1", getExistingPdfUrl(product, "pdf1"));
    updatePdfUrl("pdf2", getExistingPdfUrl(product, "pdf2"));
    setIsModalOpen(true);
  };

  const handleAddClick = () => {
    setEditingProduct(null);
    setSubmitError("");
    setFormData({
      name: "",
      tagline: "",
      description: "",
      imageName: "",
      pdf1Name: "",
      pdf2Name: "",
      pdf1Label: settings.pdf1Label || "Technical Datasheet",
      pdf2Label: settings.pdf2Label || "Specification Drawing",
      showOnHome: true,
    });
    setFiles({
      image: null,
      pdf1: null,
      pdf2: null,
    });
    resetAllPreviews();
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    try {
      let isApiSuccessful = false;

      // 1. Attempt upload to backend API (FormData with Multer & Cloudinary)
      try {
        const payload = new FormData();
        payload.append("name", formData.name);
        payload.append("tagline", formData.tagline.trim());
        payload.append("description", formData.description);
        payload.append("pdf1Name", formData.pdf1Label.trim() || formData.pdf1Name || "Technical Datasheet");
        payload.append("pdf2Name", formData.pdf2Label.trim() || formData.pdf2Name || "Specification Drawing");
        payload.append("showOnHome", String(formData.showOnHome));

        if (files.image) payload.append("image", files.image);
        if (files.pdf1) payload.append("pdf1", files.pdf1);
        if (files.pdf2) payload.append("pdf2", files.pdf2);

        const targetId = editingProduct ? editingProduct._id || editingProduct.id : null;
        const url = targetId && !targetId.startsWith("custom-") && !targetId.startsWith("hv-") && !targetId.startsWith("vacuum-") && !targetId.startsWith("current-") && !targetId.startsWith("mccb-")
          ? `/api/products/${targetId}`
          : "/api/products";
        const method = targetId && url.includes("/api/products/") ? "PUT" : "POST";

        const res = await fetch(url, {
          method,
          body: payload,
        });

        const json = await res.json();
        if (json.success) {
          isApiSuccessful = true;
          await fetchProducts();
        }
      } catch (apiErr) {
        console.warn("Backend API not reachable or credentials missing, falling back to local storage:", apiErr);
      }

      // 2. Fallback logic: Save locally into localStorage if backend is offline or returns error
      if (!isApiSuccessful) {
        let imageUrl = editingProduct ? editingProduct.imageUrl || editingProduct.image : "";
        let pdf1Url = editingProduct ? editingProduct.pdf1Url || editingProduct.pdf1 : "";
        let pdf2Url = editingProduct ? editingProduct.pdf2Url || editingProduct.pdf2 : "";
        let pdf1Name = formData.pdf1Label.trim() || "Technical Datasheet";
        let pdf2Name = formData.pdf2Label.trim() || "Specification Drawing";

        if (files.image) {
          imageUrl = await readAsDataURL(files.image);
        }
        if (files.pdf1) {
          pdf1Url = await readAsDataURL(files.pdf1);
        }
        if (files.pdf2) {
          pdf2Url = await readAsDataURL(files.pdf2);
        }

        const stored = localStorage.getItem("uv_custom_products");
        let customProducts = stored ? JSON.parse(stored) : fallbackProducts;

        if (editingProduct) {
          const editId = editingProduct._id || editingProduct.id;
          customProducts = customProducts.map((p) => {
            if ((p._id || p.id) === editId) {
              return {
                ...p,
                name: formData.name,
                tagline: formData.tagline.trim(),
                description: formData.description,
                image: imageUrl || p.image,
                imageUrl: imageUrl || p.imageUrl,
                pdf1Name,
                pdf2Name,
                pdf1: pdf1Url || p.pdf1,
                pdf2: pdf2Url || p.pdf2,
                showOnHome: formData.showOnHome,
              };
            }
            return p;
          });
        } else {
          const localId = generateLocalProductId();
          const newProduct = {
            _id: localId,
            id: localId,
            name: formData.name,
            tagline: formData.tagline.trim(),
            description: formData.description,
            image: imageUrl || "/file.svg",
            imageUrl: imageUrl || "/file.svg",
            pdf1Name,
            pdf2Name,
            pdf1: pdf1Url || "Technical Datasheet",
            pdf2: pdf2Url || "Specification Drawing",
            showOnHome: formData.showOnHome,
            iconType: "custom",
            isSystem: false,
          };
          customProducts = [newProduct, ...customProducts];
        }

        localStorage.setItem("uv_custom_products", JSON.stringify(customProducts));
        setProducts(customProducts);
      }

      setSubmitSuccess(true);
      setFormData({
        name: "",
        tagline: "",
        description: "",
        imageName: "",
        pdf1Name: "",
        pdf2Name: "",
        pdf1Label: "Technical Datasheet",
        pdf2Label: "Specification Drawing",
        showOnHome: true,
      });
      setFiles({
        image: null,
        pdf1: null,
        pdf2: null,
      });
      resetAllPreviews();
      setEditingProduct(null);

      setTimeout(() => {
        setSubmitSuccess(false);
        setIsModalOpen(false);
      }, 1500);
    } catch (err) {
      setSubmitError("An error occurred during submission: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setActionError("");
    setIsDeleting(productId);
    try {
      // 1. Try deleting via API if not demo
      try {
        await fetch(`/api/products/${productId}`, {
          method: "DELETE",
        });
      } catch (err) {
        console.warn("Backend API delete skipped, continuing local cleanup:", err);
      }

      // 2. Always clean from state and local storage fallback
      const stored = localStorage.getItem("uv_custom_products");
      if (stored) {
        const customProducts = JSON.parse(stored);
        const updatedProducts = customProducts.filter(
          (p) => p.id !== productId && p._id !== productId
        );
        localStorage.setItem("uv_custom_products", JSON.stringify(updatedProducts));
        setProducts(updatedProducts);
      } else {
        setProducts((prev) => prev.filter((p) => (p._id || p.id) !== productId));
      }
    } catch (err) {
      setActionError("Could not delete product: " + err.message);
    } finally {
      setIsDeleting(null);
    }
  };

  const toggleProductFlag = async (product, field) => {
    const prodId = product._id || product.id;
    const newStatus = product[field] === false ? true : false;

    const updatedList = products.map((p) => {
      if ((p._id || p.id) === prodId) {
        return { ...p, [field]: newStatus };
      }
      return p;
    });
    setProducts(updatedList);
    localStorage.setItem("uv_custom_products", JSON.stringify(updatedList));

    if (
      prodId &&
      !prodId.startsWith("custom-") &&
      !prodId.startsWith("hv-") &&
      !prodId.startsWith("vacuum-") &&
      !prodId.startsWith("current-") &&
      !prodId.startsWith("mccb-")
    ) {
      try {
        await fetch(`/api/products/${prodId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [field]: newStatus }),
        });
      } catch (err) {
        console.warn(`API ${field} update failed, kept in local storage:`, err);
      }
    }
  };

  const handleToggleActive = (product) => toggleProductFlag(product, "isActive");
  const handleToggleHome = (product) => toggleProductFlag(product, "showOnHome");

  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth");
    router.push("/admin");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="w-10 h-10 rounded-full border-4 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Admin Catalog Manager | BRM Power</title>
        <meta name="description" content="Manage product inventory and documentation." />
      </Head>

      <AdminLayout
        active="products"
        title="Catalog Manager"
        subtitle="Manage active public directory product listings and attachments"
        badge={
          <span className="hidden sm:inline-flex px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-brand-50 text-brand-700 border border-brand-200">
            {products.length} Total
          </span>
        }
        counts={{ products: products.length }}
        onLogout={handleLogout}
        actions={
          <button
            type="button"
            onClick={handleAddClick}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold shadow-xs transition-all cursor-pointer text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        }
      >
        <div className="flex flex-col gap-6">
          {actionError && (
            <div className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
              <button type="button" onClick={() => setActionError("")} className="text-red-500 hover:text-red-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Filter Pills + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: `All (${catalogCounts.all})` },
                { id: "active", label: `Active (${catalogCounts.active})` },
                { id: "home", label: `On Home (${catalogCounts.home})` },
                { id: "hidden", label: `Hidden on Home (${catalogCounts.hidden})` },
                { id: "inactive", label: `Inactive (${catalogCounts.inactive})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${statusFilter === tab.id
                    ? "bg-[#1e1e1e] text-white shadow-xs"
                    : "bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200"
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="w-full lg:w-72 relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-neutral-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search catalog directory..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-10 py-2 bg-white border border-neutral-200 hover:border-neutral-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 rounded-xl text-neutral-800 text-xs shadow-xs transition-all focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-[10px] font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
            {filteredProducts.map((product, i) => (
              <ProductCard
                key={product.id || product._id}
                product={product}
                index={i}
                isAdmin={true}
                onEdit={handleEditClick}
                onDelete={handleDelete}
                onToggleActive={handleToggleActive}
                onToggleHome={handleToggleHome}
                isDeleting={isDeleting === (product.id || product._id)}
              />
            ))}
            {products.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-400 italic bg-white border border-dashed border-slate-200 rounded-2xl">
                No products available in catalogue.
              </div>
            )}
            {products.length > 0 && filteredProducts.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-400 italic bg-white border border-dashed border-slate-200 rounded-2xl">
                No products match your current filter.
              </div>
            )}
          </div>
        </div>

        {/* Modal Overlay Form */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col p-6 md:p-8">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                <h3 className="text-xl font-bold text-slate-900">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-slate-500 hover:text-slate-950 transition-colors cursor-pointer rounded-lg hover:bg-slate-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Success / Error Alerts inside Modal */}
              {submitSuccess && (
                <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-4 py-3.5 rounded-xl text-sm mb-6">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <span>Product successfully saved and published!</span>
                </div>
              )}
              {submitError && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3.5 rounded-xl text-sm mb-6">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Modal Form */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Product Name & Tagline */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="name" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Product Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g. Copper Terminal Bushing"
                      className="form-input"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="tagline" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Spec Tagline (Optional)
                    </label>
                    <input
                      type="text"
                      id="tagline"
                      name="tagline"
                      maxLength={100}
                      value={formData.tagline}
                      onChange={(e) => setFormData((prev) => ({ ...prev, tagline: e.target.value }))}
                      placeholder="e.g. CRGO • 0.27mm or Nylon 66"
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Image Upload */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="imageFile" className="text-xs font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5 text-brand-500" />
                    <span>Product Image</span>
                  </label>
                  <input
                    type="file"
                    id="imageFile"
                    accept="image/*"
                    required={!editingProduct}
                    onChange={handleImageChange}
                    className="form-input py-2 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
                  />
                  {formData.imageName && (
                    <span className="text-xs text-neutral-500 truncate max-w-xs block mt-1">File: {formData.imageName}</span>
                  )}
                  {imagePreview && (
                    <div className="mt-2 w-full h-40 bg-neutral-50 border border-neutral-200 rounded-xl p-3 flex items-center justify-center overflow-hidden">
                      <img
                        src={imagePreview}
                        alt={formData.imageName || "Selected product preview"}
                        className="max-h-full max-w-full object-contain rounded-lg"
                      />
                    </div>
                  )}
                </div>

                {/* PDF 1 & PDF 2 Upload + Display Labels */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    {
                      key: "pdf1",
                      inputId: "pdf1File",
                      label: "Technical Datasheet (PDF)",
                      labelPlaceholder: "e.g. Technical Datasheet",
                    },
                    {
                      key: "pdf2",
                      inputId: "pdf2File",
                      label: "Operations / Drawings (PDF)",
                      labelPlaceholder: "e.g. Dimension Drawing",
                    },
                  ].map(({ key, inputId, label, labelPlaceholder }) => {
                    const selectedFile = files[key];
                    const fileName = formData[`${key}Name`];
                    const displayLabel = formData[`${key}Label`] ?? "";
                    const fileUrl = pdfUrls[key];
                    const isOversize = selectedFile && selectedFile.size > MAX_FILE_SIZE;

                    return (
                      <div key={key} className="flex flex-col gap-2">
                        <label htmlFor={inputId} className="text-xs font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                          <Upload className="w-3.5 h-3.5 text-brand-500" />
                          <span>{label}</span>
                        </label>
                        <input
                          type="text"
                          value={displayLabel}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, [`${key}Label`]: e.target.value }))
                          }
                          placeholder={labelPlaceholder}
                          className="form-input py-2 text-xs"
                        />
                        <input
                          type="file"
                          id={inputId}
                          accept=".pdf,application/pdf"
                          required={!editingProduct}
                          onChange={(e) => handlePdfChange(key, e)}
                          className="form-input py-2 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
                        />
                        {fileName && (
                          <div className={`mt-1 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${isOversize
                            ? "bg-red-50 border-red-200 text-red-700"
                            : "bg-neutral-50 border-neutral-200 text-neutral-700"
                            }`}>
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText className={`w-4 h-4 shrink-0 ${isOversize ? "text-red-600" : "text-brand-500"}`} />
                              <div className="min-w-0">
                                <p className="font-semibold truncate">{fileName}</p>
                                {selectedFile && (
                                  <p className={`text-[11px] ${isOversize ? "text-red-600 font-semibold" : "text-neutral-500"}`}>
                                    {formatFileSize(selectedFile.size)}
                                    {isOversize ? " — exceeds 10 MB limit" : ""}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {fileUrl && (
                                <a
                                  href={fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-neutral-200 hover:border-brand-500 text-brand-600 font-semibold transition-colors"
                                  title="Open PDF in new tab"
                                >
                                  <span>Open</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              {selectedFile && (
                                <button
                                  type="button"
                                  onClick={() => handleClearPdf(key, inputId)}
                                  className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                  title="Clear selected PDF"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="description" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Detailed Product Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    required
                    rows="4"
                    value={formData.description}
                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Provide performance ratings, insulation tolerances, raw materials, or installation details..."
                    className="form-input resize-none"
                  />
                </div>

                {/* Show on Home Page Toggle */}
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Show on Home Page</span>
                    <span className="text-[11px] text-slate-500">
                      Feature this product on the Home Page portfolio (otherwise shown only on /products)
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.showOnHome !== false}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, showOnHome: e.target.checked }))
                    }
                    className="w-4 h-4 accent-brand-500 rounded cursor-pointer shrink-0"
                  />
                </label>

                <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-neutral-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-600 font-bold transition-all text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer text-sm"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        <span>Saving Product...</span>
                      </>
                    ) : (
                      <span>{editingProduct ? "Save Changes" : "Add Product"}</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AdminLayout>
    </>
  );
}
