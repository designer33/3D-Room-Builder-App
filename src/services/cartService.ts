import type { CartItem } from '../types';
import { PRODUCTS } from '../data/products';

export interface CartPayloadItem {
  internalProductId: string;
  externalProductId: string | null;
  sku: string;
  name: string;
  price: number;
  variantId?: string;
  quantity: number;
}

export interface CartSubmissionPayload {
  sessionId: string;
  currency: string;
  items: CartPayloadItem[];
  totalAmount: number;
  createdAt: string;
}

export interface CartSubmissionResult {
  success: boolean;
  orderId?: string;
  sessionUrl?: string;
  errors?: string[];
}

/**
 * E-Commerce Cart Adapter Interface.
 * Implement this interface to connect the Room Creator to MDC's live e-commerce backend.
 */
export interface EcommerceCartAdapter {
  submitCart(payload: CartSubmissionPayload): Promise<CartSubmissionResult>;
}

class MockEcommerceCartAdapter implements EcommerceCartAdapter {
  async submitCart(payload: CartSubmissionPayload): Promise<CartSubmissionResult> {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return {
      success: true,
      orderId: `MDC-${Date.now().toString(36).toUpperCase()}`,
      sessionUrl: `https://mdc-home.com/cart?session=${payload.sessionId}`,
    };
  }
}

class CartService {
  private adapter: EcommerceCartAdapter = new MockEcommerceCartAdapter();

  setAdapter(adapter: EcommerceCartAdapter) {
    this.adapter = adapter;
  }

  validateItems(items: CartItem[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (items.length === 0) {
      errors.push('Cart is empty.');
      return { valid: false, errors };
    }
    for (const item of items) {
      const catalogProduct = PRODUCTS.find((p) => p.id === item.productId);
      if (!catalogProduct || !catalogProduct.isPurchasable) {
        errors.push(`Product ${item.sku} is not purchasable.`);
      }
      if (item.quantity <= 0 || !Number.isInteger(item.quantity)) {
        errors.push(`Invalid quantity for ${item.name}.`);
      }
      if (item.variantId && catalogProduct?.variants.length) {
        const hasVariant = catalogProduct.variants.some((v) => v.id === item.variantId);
        if (!hasVariant) {
          errors.push(`Invalid variant selected for ${item.name}.`);
        }
      }
    }
    return { valid: errors.length === 0, errors };
  }

  buildPayload(items: CartItem[]): CartSubmissionPayload {
    const sessionId = `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const payloadItems: CartPayloadItem[] = items.map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return {
        internalProductId: item.productId,
        externalProductId: product?.externalId ?? null,
        sku: item.sku,
        name: item.name,
        price: item.price,
        variantId: item.variantId,
        quantity: item.quantity,
      };
    });
    const totalAmount = items.reduce((sum, i) => sum + i.subtotal, 0);
    return {
      sessionId,
      currency: 'SAR',
      items: payloadItems,
      totalAmount,
      createdAt: new Date().toISOString(),
    };
  }

  async submitCart(items: CartItem[]): Promise<CartSubmissionResult> {
    const validation = this.validateItems(items);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }
    const payload = this.buildPayload(items);
    return this.adapter.submitCart(payload);
  }
}

export const cartService = new CartService();
