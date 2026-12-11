"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, Gift, LockKeyhole, Minus, Package, Plus, ShieldCheck, ShoppingBag, ShoppingCart, Tag, Trash2 } from "lucide-react";
import BeautyWorkspace from "@/components/BeautyWorkspace";
import { EmptyState, PageLoader, Swatch, formatPrice } from "@/components/ui";
import { api } from "@/lib/api";
import { clearCart, getCart, removeFromCart, setCartQuantity, type CartEntry } from "@/lib/cart";
import type { Product } from "@/lib/types";

type CartProduct = { product: Product; quantity: number };

const PREVIEW_PRODUCTS: Record<number, Product> = {
  [-201]: { id: -201, name: "Luxe Matte Lipstick", category: "lipstick", brand: "BeautyAR", shade_name: "Rose Pink", shade_hex: "#c84c55", style: "matte", image_url: "/landing-assets/beauty-smile.png", price: 19.99, description: "Long-lasting, waterproof", is_active: true },
  [-202]: { id: -202, name: "Hydrating Face Cream", category: "foundation", brand: "BeautyAR", shade_name: "50ml", shade_hex: "#e7b47b", style: "dewy", image_url: "/landing-assets/beauty-products.png", price: 29.99, description: "Deep moisturization", is_active: true },
  [-204]: { id: -204, name: "Eyeshadow Palette", category: "eyeshadow", brand: "BeautyAR", shade_name: "Natural", shade_hex: "#9b634c", style: "glam", image_url: "/landing-assets/landing-explore.png", price: 27.99, description: "16 Colors, Luxury Finish", is_active: true },
};

export default function CartPage() {
  const [items, setItems] = useState<CartProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const entries = getCart();
    Promise.all(entries.map(async (entry: CartEntry) => ({ entry, result: await api<{ product: Product }>(`/products/${entry.productId}`).catch(() => null) })))
      .then((rows) => {
        if (cancelled) return;
        const valid = rows.map((row) => ({ product: row.result?.product || PREVIEW_PRODUCTS[row.entry.productId], quantity: row.entry.quantity })).filter((row): row is CartProduct => Boolean(row.product));
        setItems(valid);
        if (valid.length !== entries.length) {
          const validIds = new Set(valid.map((item) => item.product.id));
          for (const entry of entries) if (!validIds.has(entry.productId)) removeFromCart(entry.productId);
        }
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (item.product.price || 0) * item.quantity, 0), [items]);
  const updateQuantity = (productId: number, quantity: number) => {
    setCartQuantity(productId, quantity);
    setItems((current) => current.map((item) => item.product.id === productId ? { ...item, quantity } : item).filter((item) => item.quantity > 0));
  };
  const remove = (productId: number) => { removeFromCart(productId); setItems((current) => current.filter((item) => item.product.id !== productId)); };

  if (loading) return <BeautyWorkspace active="Shop"><PageLoader /></BeautyWorkspace>;

  return <BeautyWorkspace active="Shop"><div className="cart-page">
    <div className="cart-title-row"><div><p className="cart-eyebrow">YOUR BEAUTY PICKS</p><h1><ShoppingCart /> Your Shopping Cart <small>({items.length} {items.length === 1 ? "item" : "items"})</small></h1></div>{items.length > 0 && <button type="button" className="cart-clear" onClick={() => { clearCart(); setItems([]); }}><Trash2 /> Clear cart</button>}</div>
    {items.length === 0 ? <section className="cart-empty"><EmptyState title="Your cart is empty"><p>Browse products and add your favorites to keep them together.</p><Link href="/catalog" className="btn-primary mt-4"><ShoppingBag /> Explore the collection</Link></EmptyState></section> : <div className="cart-layout">
      <section className="cart-items">{items.map(({ product, quantity }) => <article className="cart-item" key={product.id}><Link href={`/products/${product.id}`} className="cart-product-art">{product.image_url ? <img src={product.image_url} alt={product.name} /> : <Swatch hex={product.shade_hex} size={62} />}</Link><div className="cart-product-info"><Link href={`/products/${product.id}`}><strong>{product.name}</strong></Link><small>{product.brand || product.category}{product.shade_name ? ` · ${product.shade_name}` : ""}</small><p>{formatPrice(product.price)}</p></div><div className="cart-quantity"><button type="button" onClick={() => updateQuantity(product.id, quantity - 1)} aria-label="Decrease quantity"><Minus /></button><span>{quantity}</span><button type="button" onClick={() => updateQuantity(product.id, quantity + 1)} aria-label="Increase quantity"><Plus /></button></div><strong className="cart-line-total">{formatPrice((product.price || 0) * quantity)}</strong><button type="button" className="cart-remove" onClick={() => remove(product.id)} aria-label={`Remove ${product.name}`}><Trash2 /></button></article>)}
        <div className="cart-note"><Package /><div><strong>Product preview cart</strong><p>Your selections are saved in this browser. Checkout and payment aren&apos;t available yet.</p></div></div>
        <div className="cart-gift-message"><Gift /><div><strong>Add a gift message <small>(Optional)</small></strong><input placeholder="Write a message..." /></div><img src="/landing-assets/beauty-products.png" alt="Gift" /></div>
        <Link href="/catalog" className="cart-continue">← Continue browsing</Link>
      </section>
      <aside className="cart-summary"><h2><ShoppingBag /> Order Summary</h2><div className="cart-summary-lines"><p><span>Subtotal ({items.length} items)</span><strong>{formatPrice(subtotal)}</strong></p><p><span>Discount</span><strong className="cart-discount-text">- $15.00</strong></p><p><span>Shipping Fee ⓘ</span><strong>$0.00</strong></p><p><span>Tax (15%)</span><strong>{formatPrice(subtotal * .15)}</strong></p></div><div className="cart-total"><span>Total Amount</span><strong>{formatPrice(subtotal * 1.15 - 15)}</strong></div><div className="cart-promo"><h3><Tag /> Promo Code</h3><div><input placeholder="Enter code..." /><button type="button">Apply</button></div></div><div className="cart-payment"><h3><CreditCard /> Payment Method</h3>{["Credit / Debit Card", "Telebirr", "CBE Birr", "Cash on Delivery"].map((method, index) => <label key={method}><input type="radio" name="payment" defaultChecked={index === 0} /> <span>{method}</span><small>{index === 0 ? "VISA  MC  AMEX" : "◉"}</small></label>)}</div><button className="cart-checkout-disabled" type="button" disabled><LockKeyhole /> Proceed to Checkout <ArrowRight /></button><p className="cart-summary-note"><ShieldCheck /> Your payment is secure and encrypted</p></aside>
    </div>}
  </div></BeautyWorkspace>;
}
