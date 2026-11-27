import type { CartItem } from '../types';

export const qrService = {
  /**
   * Generates a non-sensitive session continuation URL for mobile QR scanning.
   * Only product IDs, variant IDs, and quantities are encoded — no PII.
   */
  generateSessionUrl(items: CartItem[]): string {
    const compactPayload = items.map((i) => ({
      p: i.productId,
      v: i.variantId ?? null,
      q: i.quantity,
    }));
    const encoded = btoa(JSON.stringify(compactPayload));
    const sessionToken = `mdc_${Date.now().toString(36)}`;
    return `https://mdc-home.com/continue?s=${sessionToken}&d=${encodeURIComponent(encoded)}`;
  },
};
