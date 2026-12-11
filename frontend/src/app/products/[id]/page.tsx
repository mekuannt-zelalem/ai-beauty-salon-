"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, Heart, Headphones, RefreshCcw, ShieldCheck, ShoppingCart, Sparkles, Star, Truck } from "lucide-react";
import BeautyWorkspace from "@/components/BeautyWorkspace";
import { api } from "@/lib/api";
import { addToCart } from "@/lib/cart";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/components/ui";

const preview: Product = { id: -201, name: "Luxe Matte Lipstick", category: "lipstick", brand: "BeautyAR", shade_name: "Rose Pink", shade_hex: "#dc5360", style: "matte", image_url: "/landing-assets/home-product-lipstick.jpg", price: 19.99, description: "Long-lasting matte finish with intense color and silky smooth feel.", is_active: true };
const relatedPreview = ["Crystal Glow Lip Gloss", "Velvet Lipstick", "Matte Liquid Lipstick", "Lip Care Balm", "Bloom Lipstick Set"];
const gallery = ["/landing-assets/home-product-lipstick.jpg", "/landing-assets/home-product-serum.jpg", "/landing-assets/home-product-cream.jpg", "/landing-assets/home-product-toner.jpg"];

export default function ProductDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const [product, setProduct] = useState<Product>(preview);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState(gallery[0]);
  const [selectedColor, setSelectedColor] = useState("#dc5360");
  const [quantity, setQuantity] = useState(1);
  const [favorite, setFavorite] = useState(false);
  const [tab, setTab] = useState("Product Details");

  useEffect(() => {
    try { const saved = JSON.parse(window.localStorage.getItem("beautyar_fav_products") || "[]") as number[]; setFavorite(saved.includes(id)); } catch { /* preview state is enough */ }
    if (!Number.isFinite(id) || id < 0) return;
    api<{ product: Product }>(`/products/${id}`).then((result) => setProduct(result.product)).catch(() => undefined);
    api<{ products: Product[] }>(`/products?category=lipstick`).then((result) => setRelated(result.products.filter((item) => item.id !== id).slice(0, 5))).catch(() => undefined);
  }, [id]);

  const toggleFavorite = () => {
    setFavorite((current) => {
      const next = !current;
      try { const saved = JSON.parse(window.localStorage.getItem("beautyar_fav_products") || "[]") as number[]; window.localStorage.setItem("beautyar_fav_products", JSON.stringify(next ? Array.from(new Set([...saved, product.id])) : saved.filter((item) => item !== product.id))); } catch { /* ignore storage errors */ }
      return next;
    });
  };
  const addCurrent = () => { for (let i = 0; i < quantity; i += 1) addToCart(product.id); };
  const displayRelated = related.length ? related : relatedPreview.map((name, index) => ({ ...preview, id: -220 - index, name, image_url: gallery[(index + 1) % gallery.length], price: [14.99, 18.99, 16.99, 12.99, 29.99][index] }));

  return <BeautyWorkspace active="Shop"><div className="product-reference-page">
    <div className="product-reference-breadcrumb"><Link href="/catalog"><ArrowLeft /> Back to Shop</Link><span>Shop</span><ChevronRight /><span>Makeup</span><ChevronRight /><span>Lipstick</span><ChevronRight /><b>{product.name}</b></div>
    <div className="product-reference-layout">
      <section className="product-reference-gallery"><div className="product-reference-thumbs">{gallery.map((src) => <button type="button" key={src} className={selectedImage === src ? "active" : ""} onClick={() => setSelectedImage(src)}><img src={src} alt="" /></button>)}</div><div className="product-reference-main-image"><img src={selectedImage} alt={product.name} onError={(event) => { event.currentTarget.src = gallery[0]; }} /><span className="product-reference-sale">-20%</span><span className="product-reference-3d">◇ 3D View</span></div></section>
      <section className="product-reference-info"><span className="product-bestseller"><Star /> Best Seller</span><h1>{product.name}</h1><p className="product-reference-subtitle">{product.description || "Long-lasting matte finish with intense color and silky smooth feel."}</p><div className="product-reference-rating"><span>★★★★★</span> <b>4.8</b> <small>(12k reviews)</small><i /> <small>2.5k Sold</small></div><div className="product-reference-price">{formatPrice(product.price)} <del>$24.99</del><b>20% OFF</b></div><div className="product-color-label"><strong>Color:</strong> {product.shade_name || "Rose Pink"}</div><div className="product-color-swatches">{["#f17871", "#d92d3b", "#c93452", "#b66a83", "#a6474a", "#c47a65", "#721c39"].map((color) => <button type="button" key={color} aria-label={`Select color ${color}`} className={selectedColor === color ? "active" : ""} style={{ background: color }} onClick={() => setSelectedColor(color)} />)}</div><div className="product-quantity"><strong>Quantity:</strong><button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><span>{quantity}</span><button type="button" onClick={() => setQuantity(quantity + 1)}>+</button></div><div className="product-reference-actions"><button type="button" className="product-add-cart" onClick={addCurrent}><ShoppingCart /> Add to Cart</button><button type="button" className={`product-favorite ${favorite ? "active" : ""}`} aria-label="Save favorite" onClick={toggleFavorite}><Heart /></button><Link href="/cart" className="product-buy-now" onClick={addCurrent}>⚡ Buy Now</Link></div></section>
      <aside className="product-reference-aside"><Benefit icon={<Truck />} title="Free Shipping" text="On orders over $50" /><Benefit icon={<ShieldCheck />} title="Secure Payment" text="100% secure & encrypted" /><Benefit icon={<Headphones />} title="24/7 Support" text="Always here to help" /><Benefit icon={<RefreshCcw />} title="Easy Returns" text="30 days return policy" /><section className="product-try-banner"><h2>Try It<br />Virtually</h2><p>See how this lipstick<br />looks on you with AR</p><Link href={`/try-on?products=${product.id}`}>Try Now <ArrowRight /></Link></section></aside>
    </div>
    <section className="product-reference-lower"><div className="product-reference-tabs">{["Product Details", "Reviews (12k)", "Shipping Info", "Return Policy"].map((item) => <button type="button" className={tab === item ? "active" : ""} onClick={() => setTab(item)} key={item}>{item}</button>)}</div><p className="product-reference-description">{tab === "Product Details" ? "Experience the perfect blend of beauty and comfort. Our Luxe Matte Lipstick delivers rich, long-lasting color with a lightweight, velvety finish. Perfect for any occasion." : tab === "Reviews (12k)" ? "Loved by thousands of beauty shoppers. Customers praise the comfortable matte finish and rich color payoff." : tab === "Shipping Info" ? "Free shipping is available on orders over $50. Orders are carefully packed and tracked." : "Returns are accepted within 30 days according to our return policy."}</p></section>
    <section className="product-related-reference"><div className="product-related-heading"><h2><Sparkles /> You May Also Like</h2><Link href="/catalog">View All <ArrowRight /></Link></div><div className="product-related-grid">{displayRelated.map((item) => <Link href={`/products/${item.id}`} className="product-related-card" key={item.id}><div><img src={item.image_url || gallery[0]} alt="" /></div><button type="button" aria-label="Save product"><Heart /></button><strong>{item.name}</strong><span>★ 4.8 <small>(8k)</small></span><b>{formatPrice(item.price)}</b><i><ShoppingCart /></i></Link>)}</div></section>
  </div></BeautyWorkspace>;
}

function Benefit({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) { return <div className="product-benefit"><span>{icon}</span><div><strong>{title}</strong><small>{text}</small></div><ChevronRight /></div>; }
