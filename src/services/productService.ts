import { PRODUCTS, CATEGORIES } from '../data/products';
import type { Product } from '../types';

export interface ProductFilterOptions {
  category?: string;
  search?: string;
  maxPrice?: number;
  sortBy?: 'default' | 'price-asc' | 'price-desc' | 'popularity';
}

/**
 * Product catalog service.
 * Currently backed by local mock data; ready to be swapped for MDC REST API.
 */
export const productService = {
  async getAllProducts(): Promise<Product[]> {
    return PRODUCTS;
  },

  async getProductById(id: string): Promise<Product | undefined> {
    return PRODUCTS.find((p) => p.id === id);
  },

  async getCategories() {
    return CATEGORIES;
  },

  filterProducts(options: ProductFilterOptions): Product[] {
    let list = [...PRODUCTS];
    if (options.category && options.category !== 'all') {
      list = list.filter((p) => p.category === options.category);
    }
    if (options.search) {
      const q = options.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.nameAr.includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }
    if (options.maxPrice !== undefined) {
      list = list.filter((p) => p.price <= options.maxPrice!);
    }
    if (options.sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (options.sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (options.sortBy === 'popularity') {
      list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    }
    return list;
  },
};
