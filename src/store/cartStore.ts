import { create } from 'zustand';
import type { CartItem, Cart } from '../types';
import { cartService } from '../services/cartService';

interface CartStore {
  cart: Cart;
  addItem: (item: Omit<CartItem, 'subtotal'>) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, qty: number, variantId?: string) => void;
  clearCart: () => void;
  syncFromObjects: (objects: any[], products: any[]) => void;
  checkout: () => Promise<{ success: boolean; orderId?: string }>;
}

const emptyCart: Cart = { items: [], total: 0, itemCount: 0 };

function recalculate(items: CartItem[]): Cart {
  const total = items.reduce((sum, i) => sum + i.subtotal, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { items, total, itemCount };
}

export const useCartStore = create<CartStore>((set, get) => ({
  cart: emptyCart,

  addItem: (item) => {
    const { cart } = get();
    const existing = cart.items.find(
      (i) => i.productId === item.productId && i.variantId === item.variantId
    );
    let newItems: CartItem[];
    if (existing) {
      newItems = cart.items.map((i) =>
        i.productId === item.productId && i.variantId === item.variantId
          ? { ...i, quantity: i.quantity + item.quantity, subtotal: (i.quantity + item.quantity) * i.price }
          : i
      );
    } else {
      newItems = [...cart.items, { ...item, subtotal: item.price * item.quantity }];
    }
    set({ cart: recalculate(newItems) });
  },

  removeItem: (productId, variantId) => {
    const { cart } = get();
    const newItems = cart.items.filter(
      (i) => !(i.productId === productId && i.variantId === variantId)
    );
    set({ cart: recalculate(newItems) });
  },

  updateQuantity: (productId, qty, variantId) => {
    const { cart } = get();
    if (qty <= 0) {
      get().removeItem(productId, variantId);
      return;
    }
    const newItems = cart.items.map((i) =>
      i.productId === productId && i.variantId === variantId
        ? { ...i, quantity: qty, subtotal: qty * i.price }
        : i
    );
    set({ cart: recalculate(newItems) });
  },

  clearCart: () => set({ cart: emptyCart }),

  syncFromObjects: (objects, products) => {
    // Aggregate canvas objects into cart items
    const quantityMap: Record<string, { qty: number; variantId?: string }> = {};
    for (const obj of objects) {
      const key = `${obj.productId}__${obj.variantId ?? 'default'}`;
      if (!quantityMap[key]) quantityMap[key] = { qty: 0, variantId: obj.variantId };
      quantityMap[key].qty += 1;
    }
    const items: CartItem[] = [];
    for (const [key, { qty, variantId }] of Object.entries(quantityMap)) {
      const productId = key.split('__')[0];
      const product = products.find((p: any) => p.id === productId);
      if (!product || !product.isPurchasable) continue;
      const variant = product.variants?.find((v: any) => v.id === variantId);
      items.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        image: product.thumbnail,
        price: product.price,
        currency: product.currency,
        quantity: qty,
        variantId,
        variantName: variant?.name,
        subtotal: product.price * qty,
      });
    }
    set({ cart: recalculate(items) });
  },

  checkout: async () => {
    const { cart } = get();
    const result = await cartService.submitCart(cart.items);
    return { success: result.success, orderId: result.orderId };
  },
}));
