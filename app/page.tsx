/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Plus,
  Minus,
  ArrowRight,
  CheckCircle2,
  Truck,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Product {
  id: number;
  name: string;
  description: string;
  category: "Imported" | "Leather" | "Two-Piece Set" | "Hoodies" | "Sweat shirt" | "Pants" | "More" | "";
  price: number;
  oldPrice?: number;
  tag?: string;
  sizes: string[];
  images: string[]; // كل منتج له صوره الخاصة لوحده
}

interface CartItem extends Omit<Product, "images"> {
  image: string;
  selectedSize: string;
  quantity: number;
}

const HERO_BACKGROUND =
  "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1800&q=80";

// حط صور كل موديل في مصفوفة images الخاصة بيه
// مثلاً: ["/images/leather-1-front.jpg", "/images/leather-1-back.jpg", "/images/leather-1-detail.jpg"]
const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "JACKET GELD",
    description: "جاكيت جلد بتصميم عصري، مستتورد / متوفر منه لونين.",
    category: "Leather",
    price: 1950,
    oldPrice: 2200,
    sizes: ["M", "L", "XL" , "XXL"],
    images: [
      "/images/leather-1-a.jpg",
      "/images/leather-1-b.jpg",
      "/images/leather-1-c.jpg",
      "/images/leather-1-d.jpg",
    ],
  },
  {
    id: 2,
    name: "JACKET BLACK مستورد",
    description: "بومبر بلمسة فينتج كلاسيكية مناسبة للخروجات اليومية والشتاء.",
    category: "Imported",
    price: 3350,
    sizes: ["M", "L", "XL" , "XXL"],
    images: [
      "/images/leather-2-a.jpg",
      "/images/leather-2-b.jpg",
      "/images/leather-2-c.jpg",
    ],
  },
  {
    id: 3,
    name: "JACKET DIOR",
    description: "جاكيت مستتورد بتطريز مختلف وجديد.",
    category: "Imported",
    price: 2750,
    tag: "LIMITED",
    sizes: ["M", "L", "XL", "XXL"],
    images: [
      "/images/leather-3-a.jpg",
      "/images/leather-3-b.jpg",
      "/images/leather-3-c.jpg",
      "/images/leather-3-d.jpg",
      "/images/leather-3-e.jpg",
    ],
  },
  {
    id: 4,
    name: "TRICO 7 TECHRT",
    description: "تريكو تقيل بخامة قطنية ناعمة تحافظ على شكلها وقصتها / متوفر منه البرجندي و الاسود.",
    category: "Sweat shirt",
    price: 850,
    sizes: ["M", "L"],
    images: [
      "/images/trico-1-a.jpg",
      "/images/trico-1-b.jpg",
      "/images/trico-1-c.jpg",
      "/images/trico-1-d.jpg",
    ],
  },
  {
    id: 5,
    name: "polo shirt",
    description: "راوند بولو مميز و بشكل مختلف ",
    category: "Sweat shirt",
    price: 950,
      oldPrice: 1200,
    sizes: ["M", "L", "XL" , "XXL"],
    images: [
      "/images/imported-1-a.jpg",
    ],
  },
  {
    id: 6,
    name: "Wide Melton Tracksuit",
    description: "بنطلون كارجو واسع بجيوب جانبية عملية وقصة مريحة.",
    category: "Two-Piece Set",
    price: 1750,
    oldPrice: 2250,
    sizes: ["M", "L", "XL", "XXL"],
    images: [
      "/images/tracksuit-1-1.jpg",
      "/images/tracksuit-1-2.jpg",
      "/images/tracksuit-1-3.jpg",
      "/images/tracksuit-1-4.jpg",
      "/images/tracksuit-1-5.jpg",
      "/images/tracksuit-1-6.jpg"
    ],
  },
];

const CATEGORIES = ["All", "Imported", "Leather", "Two-Piece Set", "Hoodies", "Sweat shirt", "Pants", "More"] as const;
const GOVERNORATES: { name: string; shipping: number }[] = [
  { name: "القاهرة", shipping: 95 },
  { name: "الجيزة", shipping: 95 },
  { name: "الإسكندرية", shipping: 95 },
  { name: "الدقهلية", shipping: 80 },
  { name: "البحيرة", shipping: 80 },
  { name: "القليوبية", shipping: 70 },
  { name: "المنوفية", shipping: 75 },
  { name: "الغربية", shipping: 80 },
  { name: "كفر الشيخ", shipping: 80 },
  { name: "الشرقية", shipping: 75 },
  { name: "دمياط", shipping: 80 },
  { name: "بورسعيد", shipping: 85 },
  { name: "الإسماعيلية", shipping: 85 },
  { name: "السويس", shipping: 85 },
  { name: "الفيوم", shipping: 135 },
  { name: "بني سويف", shipping: 135 },
  { name: "المنيا", shipping: 135 },
  { name: "أسيوط", shipping: 135 },
  { name: "سوهاج", shipping: 135 },
  { name: "قنا", shipping: 165 },
  { name: "الأقصر", shipping: 165 },
  { name: "أسوان", shipping: 165 },
  { name: "البحر الأحمر", shipping: 105 },
  { name: "الوادي الجديد", shipping: 165 },
  { name: "مطروح", shipping: 165 },
];
export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // تتبع الصورة النشطة لكل منتج في الكارت
  const [cardImageIndex, setCardImageIndex] = useState<{ [productId: number]: number }>({});

  // نافذة عرض صور وتفاصيل الموديل الواحد
  const [activeProductModal, setActiveProductModal] = useState<Product | null>(null);
  const [modalImageIdx, setModalImageIdx] = useState<number>(0);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  const [selectedSizes, setSelectedSizes] = useState<{ [key: number]: string }>({
    1: "L",
    2: "L",
    3: "L",
    4: "L",
    5: "L",
    6: "32",
  });

  // Checkout Form State
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [governorate, setGovernorate] = useState("القاهرة");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const filteredProducts = PRODUCTS.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const cycleCardImage = (productId: number, totalImages: number, delta: number) => {
    setCardImageIndex((prev) => {
      const current = prev[productId] || 0;
      const next = (current + delta + totalImages) % totalImages;
      return { ...prev, [productId]: next };
    });
  };

  const openProductGallery = (product: Product, startIdx = 0) => {
    setActiveProductModal(product);
    setModalImageIdx(startIdx);
  };

  const addToCart = (product: Product, customImage?: string) => {
    const size = selectedSizes[product.id] || product.sizes[0];
    const currentIdx = cardImageIndex[product.id] || 0;
    const chosenImage = customImage || product.images[currentIdx] || product.images[0];

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.id === product.id && item.selectedSize === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      const { images: _ignored, ...rest } = product;
      return [...prev, { ...rest, image: chosenImage, selectedSize: size, quantity: 1 }];
    });
    setActiveProductModal(null);
    setIsCartOpen(true);
  };

  const updateQuantity = (id: number, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id && item.selectedSize === size
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingThreshold = 2500;

  const selectedGov = GOVERNORATES.find((g) => g.name === governorate);
  const baseShipping = selectedGov ? selectedGov.shipping : 85;
  const shippingFee =
  subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : baseShipping;
  const totalAmount = subtotal + shippingFee;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const cleanPhone = customerPhone.replace(/\s+/g, "").trim();
  const egyptPhoneRegex = /^01[0125][0-9]{8}$/;

  if (!egyptPhoneRegex.test(cleanPhone)) {
    alert("من فضلك أدخل رقم موبايل صحيح مكون من 11 رقم ويبدأ بـ 01");
    return;
  }

  try {
    const orderPayload = {
      name: customerName,
      phone: customerPhone,
      governorate: governorate,
      address: address,
      payment_method: paymentMethod,
      subtotal: subtotal,
      shipping_fee: shippingFee,
      total_amount: totalAmount,
      items: cart,
      status: "pending",
    };

    const { error } = await supabase.from("orders").insert([orderPayload]);

    if (error) {
      console.error("Supabase insert error:", error);
      alert("حصلت مشكلة أثناء حفظ الطلب، جرّب تاني.");
      return;
    }

    setOrderSubmitted(true);
    setTimeout(() => {
      setCart([]);
    }, 500);
  } catch (err) {
    console.error("Checkout error:", err);
    alert("حصل خطأ غير متوقع أثناء إرسال الطلب.");
  }
};

  const resetCheckout = () => {
    setOrderSubmitted(false);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
  };

  return (
    <div className="min-h-screen bg-white text-neutral-950 font-sans selection:bg-neutral-950 selection:text-white">
      {/* Top Announcement Bar */}
      <div className="bg-neutral-950 text-white text-center text-[11px] sm:text-xs font-semibold tracking-widest uppercase py-2.5 px-4">
        FREE SHIPPING ON ORDERS OVER 2,500 EGP • CASH ON DELIVERY & INSTAPAY
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-neutral-800 hover:text-black p-1"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <a
              href="#"
              onClick={() => setSelectedCategory("All")}
              className="text-xl sm:text-2xl font-black tracking-tighter uppercase text-neutral-950"
            >
              ARCO <span className="font-light tracking-widest text-neutral-500">PRIME</span>
            </a>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-bold tracking-widest uppercase">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`transition-all py-1 ${
                  selectedCategory === cat
                    ? "text-neutral-950 border-b-2 border-neutral-950"
                    : "text-neutral-400 hover:text-neutral-950"
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 text-neutral-700 hover:text-black hover:bg-neutral-100 rounded-full transition"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 bg-neutral-950 text-white px-4 py-2 rounded-full text-xs font-bold tracking-wider hover:bg-neutral-800 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{totalItems}</span>
            </button>
          </div>
        </div>

        {isSearchOpen && (
          <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-3">
            <div className="max-w-2xl mx-auto flex items-center gap-2">
              <Search className="w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن جاكيت جلد، هودي، مستورد، بنطلون..."
                className="w-full bg-transparent text-sm focus:outline-none text-neutral-900 placeholder:text-neutral-400"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-xs text-neutral-500 hover:text-black"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setIsMobileMenuOpen(false);
                }}
                className={`block w-full text-left px-3 py-2 text-xs font-bold uppercase tracking-widest ${
                  selectedCategory === cat
                    ? "bg-neutral-950 text-white"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Centered Hero Section with Ready Background */}
      <section className="relative h-[82vh] flex items-center justify-center overflow-hidden bg-neutral-950 text-white">
        <img
          src={HERO_BACKGROUND}
          alt="ARCO Prime Style Background"
          className="absolute inset-0 w-full h-full object-cover opacity-55 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30" />

        <div className="relative z-10 text-center max-w-3xl px-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-[11px] font-bold uppercase tracking-widest mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>NEW SEASON DROP • EGYPT</span>
          </div>

          <h1 className="text-5xl sm:text-7xl font-black tracking-tighter uppercase leading-none mb-5 drop-shadow-md">
            ARCO PRIME STYLE
          </h1>

          <p className="text-neutral-200 text-base sm:text-lg max-w-xl mx-auto mb-9 leading-relaxed">
            تشكيلة مختارة من الجواكت الجلد، القطع المستوردة، الهوديز الأوفرسايز، والبناطيل العصرية بخامات استثنائية.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="#collection"
              className="bg-white text-neutral-950 px-8 py-3.5 text-xs font-black uppercase tracking-widest hover:bg-neutral-200 transition flex items-center gap-2"
            >
              <span>Shop Collection</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => {
                setSelectedCategory("Leather");
                document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="border border-white/60 bg-black/30 backdrop-blur-sm text-white px-8 py-3.5 text-xs font-black uppercase tracking-widest hover:bg-white hover:text-neutral-950 transition"
            >
              Explore Leather
            </button>
          </div>
        </div>
      </section>

      {/* Collection Section */}
      <main id="collection" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-neutral-200 pb-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-400 mb-1">
              CURATED CATALOG
            </p>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
              {selectedCategory === "All" ? "All Collections" : `${selectedCategory} Collection`}
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? "bg-neutral-950 text-white border-neutral-950"
                    : "bg-white text-neutral-600 border-neutral-300 hover:border-neutral-950 hover:text-neutral-950"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-neutral-500">
            مفيش منتجات مطابقة لبحثك حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => {
              const currentIdx = cardImageIndex[product.id] || 0;
              const currentImage = product.images[currentIdx] || product.images[0];

              return (
                <div
                  key={product.id}
                  className="group bg-white border border-neutral-200 flex flex-col justify-between hover:border-neutral-950 transition duration-300"
                >
                  <div>
                    {/* Product Multi-Image Gallery Box */}
                    <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                      <img
                        src={currentImage}
                        alt={`${product.name} - view ${currentIdx + 1}`}
                        onClick={() => openProductGallery(product, currentIdx)}
                        className="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition duration-500"
                      />

                      {product.tag && (
                        <span className="absolute top-3 left-3 bg-neutral-950 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1">
                          {product.tag}
                        </span>
                      )}

                      {/* زر فتح معرض صور الموديل بالكامل */}
                      <button
                        type="button"
                        onClick={() => openProductGallery(product, currentIdx)}
                        title="عرض كل صور الموديل"
                        className="absolute top-3 right-3 bg-white/90 hover:bg-white text-neutral-950 p-2 rounded-full shadow-xs transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* أسهم التنقل بين صور الموديل الواحد */}
                      {product.images.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              cycleCardImage(product.id, product.images.length, -1);
                            }}
                            aria-label="Previous image"
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/85 hover:bg-white text-neutral-950 p-1.5 rounded-full shadow-xs transition"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              cycleCardImage(product.id, product.images.length, 1);
                            }}
                            aria-label="Next image"
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/85 hover:bg-white text-neutral-950 p-1.5 rounded-full shadow-xs transition"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          {/* مؤشر الصور تحت الكارت */}
                          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/50 backdrop-blur-xs px-2.5 py-1 rounded-full">
                            {product.images.map((_, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setCardImageIndex((prev) => ({ ...prev, [product.id]: idx }))
                                }
                                className={`h-1.5 rounded-full transition-all ${
                                  currentIdx === idx ? "w-4 bg-white" : "w-1.5 bg-white/50"
                                }`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                        <span>{product.category}</span>
                        <span>{product.images.length} Photos</span>
                      </div>

                      <h3
                        onClick={() => openProductGallery(product, currentIdx)}
                        className="font-bold text-sm text-neutral-900 cursor-pointer hover:underline"
                      >
                        {product.name}
                      </h3>

                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="font-black text-base text-neutral-950">
                          {product.price} EGP
                        </span>
                        {product.oldPrice && (
                          <span className="text-xs text-neutral-400 line-through">
                            {product.oldPrice} EGP
                          </span>
                        )}
                      </div>

                      {/* Size Selector */}
                      <div className="mt-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {product.sizes.map((size) => (
                            <button
                              key={size}
                              onClick={() =>
                                setSelectedSizes((prev) => ({ ...prev, [product.id]: size }))
                              }
                              className={`min-w-[34px] h-8 px-2 text-[11px] font-bold border transition ${
                                (selectedSizes[product.id] || product.sizes[0]) === size
                                  ? "bg-neutral-950 text-white border-neutral-950"
                                  : "bg-white text-neutral-600 border-neutral-300 hover:border-neutral-950"
                              }`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="px-4 pb-4 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => openProductGallery(product, currentIdx)}
                      className="col-span-1 border border-neutral-950 text-neutral-950 py-3 text-[11px] font-bold uppercase tracking-wider hover:bg-neutral-100 transition"
                    >
                      Photos
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(product, currentImage)}
                      className="col-span-2 bg-neutral-950 text-white py-3 text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Product Multi-Photo Lightbox Modal */}
      {activeProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="bg-white text-neutral-950 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl max-h-[92vh]">
            {/* Left: Model Photos Viewer */}
            <div className="bg-neutral-100 p-4 flex flex-col justify-between">
              <div className="relative aspect-[3/4] bg-neutral-200 overflow-hidden">
                <img
                  src={activeProductModal.images[modalImageIdx] || activeProductModal.images[0]}
                  alt={`${activeProductModal.name} photo ${modalImageIdx + 1}`}
                  className="w-full h-full object-cover"
                />
                {activeProductModal.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setModalImageIdx(
                          (prev) =>
                            (prev - 1 + activeProductModal.images.length) %
                            activeProductModal.images.length
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-neutral-950 p-2 rounded-full shadow-xs"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setModalImageIdx(
                          (prev) => (prev + 1) % activeProductModal.images.length
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-neutral-950 p-2 rounded-full shadow-xs"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails للموديل الواحد */}
              <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
                {activeProductModal.images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setModalImageIdx(idx)}
                    className={`w-16 h-20 border-2 overflow-hidden shrink-0 transition ${
                      modalImageIdx === idx
                        ? "border-neutral-950"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumb ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Product Info & Size */}
            <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                      {activeProductModal.category}
                    </span>
                    <h3 className="text-xl font-black text-neutral-950 mt-1">
                      {activeProductModal.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProductModal(null)}
                    className="text-neutral-500 hover:text-black"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex items-center gap-3 mt-4">
                  <span className="text-2xl font-black text-neutral-950">
                    {activeProductModal.price} EGP
                  </span>
                  {activeProductModal.oldPrice && (
                    <span className="text-sm text-neutral-400 line-through">
                      {activeProductModal.oldPrice} EGP
                    </span>
                  )}
                </div>

                <p className="text-sm text-neutral-600 mt-4 leading-relaxed">
                  {activeProductModal.description}
                </p>

                <div className="mt-6">
                  <span className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                    Select Size:
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {activeProductModal.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() =>
                          setSelectedSizes((prev) => ({
                            ...prev,
                            [activeProductModal.id]: size,
                          }))
                        }
                        className={`min-w-[42px] h-10 px-3 text-xs font-bold border transition ${
                          (selectedSizes[activeProductModal.id] ||
                            activeProductModal.sizes[0]) === size
                            ? "bg-neutral-950 text-white border-neutral-950"
                            : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-950"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() =>
                    addToCart(
                      activeProductModal,
                      activeProductModal.images[modalImageIdx] || activeProductModal.images[0]
                    )
                  }
                  className="w-full bg-neutral-950 text-white py-4 text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition"
                >
                  Add to Cart • {activeProductModal.price} EGP
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trust Badges */}
      <section className="border-t border-neutral-200 bg-neutral-50 py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="flex flex-col items-center">
            <Truck className="w-6 h-6 text-neutral-950 mb-2" />
            <h4 className="text-xs font-black uppercase tracking-wider">Fast Delivery</h4>
            <p className="text-xs text-neutral-500 mt-1">توصيل سريع لجميع محافظات مصر خلال 2-4 أيام</p>
          </div>
          <div className="flex flex-col items-center">
            <ShieldCheck className="w-6 h-6 text-neutral-950 mb-2" />
            <h4 className="text-xs font-black uppercase tracking-wider">Premium Quality</h4>
            <p className="text-xs text-neutral-500 mt-1">خامات مستوردة ومختارة بعناية ومعاينة قبل الاستلام</p>
          </div>
          <div className="flex flex-col items-center">
            <ExternalLink className="w-6 h-6 text-neutral-950 mb-2" />
            <h4 className="text-xs font-black uppercase tracking-wider">@arco_prime_style</h4>
            <p className="text-xs text-neutral-500 mt-1">تابع أحدث الكولكشنات والعروض على إنستجرام</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-950 text-white py-10 px-4 text-center">
        <p className="text-base font-black uppercase tracking-widest mb-2">ARCO PRIME STYLE</p>
        <p className="text-neutral-400 text-xs mb-4">
          Imported • Leather • Hoodies • Pants & Streetwear
        </p>
        <div
  dir="ltr"
  className="mt-5 flex flex-wrap items-center justify-center gap-8 md:gap-14 text-sm text-neutral-200"
>
  {/* إنستجرام - على الشمال */}
  <a
    href="https://www.instagram.com/arco_prime_style/"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 hover:text-white transition"
  >
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
    <span>Instagram</span>
  </a>

  {/* واتساب - في النص */}
  <a
    href="https://wa.me/201222530293"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 hover:text-white transition"
  >
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
    <span>WhatsApp</span>
  </a>

  {/* فيسبوك - على اليمين */}
  <a
    href="https://www.facebook.com/share/1Cu7s9Jzwk/"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 hover:text-white transition"
  >
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
    <span>Facebook</span>
  </a>
</div>
      </footer>

      {/* Slide-out Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white text-neutral-950 h-full flex flex-col justify-between p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <h3 className="text-base font-black uppercase tracking-wider">
                  Shopping Cart ({totalItems})
                </h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="text-neutral-500 hover:text-black"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {subtotal > 0 && (
                <div className="mt-4 bg-neutral-100 p-3 text-xs">
                  {subtotal >= freeShippingThreshold ? (
                    <p className="font-bold text-neutral-950">
                      مبروك! حصلت على شحن مجاني لطلبك 🎉
                    </p>
                  ) : (
                    <p className="text-neutral-700">
                      أضف منتجات بقيمة{" "}
                      <span className="font-bold text-neutral-950">
                        {freeShippingThreshold - subtotal} EGP
                      </span>{" "}
                      للحصول على شحن مجاني!
                    </p>
                  )}
                </div>
              )}

              {cart.length === 0 ? (
                <div className="py-24 text-center text-neutral-400 text-sm">
                  سلة المشتريات فارغة حالياً
                </div>
              ) : (
                <div className="mt-5 space-y-4 max-h-[55vh] overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={`${item.id}-${item.selectedSize}`}
                      className="flex gap-4 border-b border-neutral-100 pb-4"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-24 object-cover bg-neutral-100"
                      />
                      <div className="flex-1">
                        <h4 className="text-xs font-bold text-neutral-900">{item.name}</h4>
                        <p className="text-xs text-neutral-500 mt-1">
                          Size: <span className="text-neutral-950 font-bold">{item.selectedSize}</span>
                        </p>
                        <p className="text-sm font-black mt-1">{item.price} EGP</p>

                        <div className="flex items-center gap-3 mt-2">
                          <button
                            onClick={() => updateQuantity(item.id, item.selectedSize, -1)}
                            className="p-1 border border-neutral-300 hover:border-black"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.selectedSize, 1)}
                            className="p-1 border border-neutral-300 hover:border-black"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-neutral-200 pt-4">
                <div className="flex items-center justify-between text-sm mb-4">
                  <span className="text-neutral-500 uppercase font-semibold">Subtotal</span>
                  <span className="text-lg font-black">{subtotal} EGP</span>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full bg-neutral-950 text-white py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white text-neutral-950 w-full max-w-lg p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            {orderSubmitted ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-14 h-14 text-neutral-950 mx-auto mb-4" />
                <h3 className="text-2xl font-black uppercase tracking-tight mb-2">
                  تم استلام طلبك بنجاح!
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
   ARCO PRIME STYLE شكرا لثقتك فيٍ
  <br />
  وسيتم التواصل معك قريبا
</p>
                <button
                  onClick={resetCheckout}
                  className="bg-neutral-950 text-white px-8 py-3 text-xs font-bold uppercase tracking-widest"
                >
                  العودة للمتجر
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-neutral-200 pb-4 mb-5">
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    إتمام الطلب (Checkout)
                  </h3>
                  <button
                    onClick={() => setIsCheckoutOpen(false)}
                    className="text-neutral-500 hover:text-black"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">الاسم بالكامل</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="اكتب اسمك الثلاثي"
                      className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      رقم الموبايل (واتساب)
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={11}
                      placeholder="01xxxxxxxxx"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">المحافظة</label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 focus:outline-none bg-white"
                    >
                      <option value="" disabled>
                     اختر المحافظة
                    </option>
                    {GOVERNORATES.map((gov) => (
                    <option key={gov.name} value={gov.name}>
                    {gov.name}
                    </option>
                   ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">العنوان بالتفصيل</label>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="المنطقة، اسم الشارع، رقم العمارة، علامة مميزة"
                      className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">طريقة الدفع</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("COD")}
                        className={`py-2.5 text-xs font-bold border ${
                          paymentMethod === "COD"
                            ? "bg-neutral-950 text-white border-neutral-950"
                            : "border-neutral-300 text-neutral-700"
                        }`}
                      >
                        الدفع عند الاستلام (COD)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("InstaPay")}
                        className={`py-2.5 text-xs font-bold border ${
                          paymentMethod === "InstaPay"
                            ? "bg-neutral-950 text-white border-neutral-950"
                            : "border-neutral-300 text-neutral-700"
                        }`}
                      >
                        InstaPay / محفظة
                      </button>
                    </div>
                  </div>

                  <div className="bg-neutral-100 p-4 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span>المجموع الفرعي:</span>
                      <span className="font-bold">{subtotal} EGP</span>
                    </div>
                    <div className="flex justify-between">
                      <span>مصاريف الشحن:</span>
                      <span className="font-bold">
                        {shippingFee === 0 ? "مجاني" : `${shippingFee} EGP`}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-black border-t border-neutral-300 pt-2 mt-2">
                      <span>الإجمالي النهائي:</span>
                      <span>{totalAmount} EGP</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-neutral-950 text-white py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition"
                  >
                    تأكيد الأوردر الآن
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}