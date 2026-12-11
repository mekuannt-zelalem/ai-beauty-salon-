export interface CartEntry { productId: number; quantity: number; }

const KEY = "beautyar_cart";
const EVENT = "beautyar:cart-change";

export function getCart(): CartEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) || "[]") as CartEntry[];
    return Array.isArray(parsed) ? parsed.filter((item) => Number.isFinite(item.productId) && item.quantity > 0) : [];
  } catch { return []; }
}

function writeCart(items: CartEntry[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(productId: number) {
  const items = getCart();
  const existing = items.find((item) => item.productId === productId);
  if (existing) existing.quantity += 1;
  else items.push({ productId, quantity: 1 });
  writeCart(items);
}

export function setCartQuantity(productId: number, quantity: number) {
  const items = getCart().map((item) => item.productId === productId ? { ...item, quantity } : item).filter((item) => item.quantity > 0);
  writeCart(items);
}

export function removeFromCart(productId: number) { writeCart(getCart().filter((item) => item.productId !== productId)); }
export function clearCart() { writeCart([]); }
export function cartEventName() { return EVENT; }
