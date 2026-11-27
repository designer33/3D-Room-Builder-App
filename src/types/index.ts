// Product Types
export interface ProductVariant {
  id: string;
  name: string;
  image?: string;
  color?: string;
}

export interface Product {
  id: string;
  externalId: string | null;
  sku: string;
  name: string;
  nameAr: string;
  category: string;
  price: number;
  currency: string;
  image: string;
  thumbnail: string;
  width: number;
  height: number;
  transparent: boolean;
  variants: ProductVariant[];
  isPurchasable: boolean;
  badge?: string;
  rating?: number;
}

// Editor Types
export interface CanvasObject {
  objectId: string;
  productId: string;
  sku: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  skewX?: number;
  skewY?: number;
  zIndex: number;
  variantId?: string;
  image: string;
  productName: string;
  price: number;
  locked: boolean;
  visible: boolean;
}

export interface EditorState {
  objects: CanvasObject[];
  selectedObjectId: string | null;
  roomBackground: string | null;
  roomType: string;
  wallColor: string;
  floorType: string;
  lighting: string;
  zoom: number;
  panX: number;
  panY: number;
  history: CanvasObject[][];
  historyIndex: number;
  projectName: string;
}

// Cart Types
export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  image: string;
  price: number;
  currency: string;
  quantity: number;
  variantId?: string;
  variantName?: string;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// Room Template Types
export interface RoomTemplate {
  id: string;
  name: string;
  nameAr: string;
  category: string;
  categoryAr: string;
  image: string;
  thumbnail: string;
  style: 'empty' | 'partial' | 'decorated';
  description: string;
  descriptionAr: string;
}

// Language
export type Language = 'en' | 'ar';

// Toast
export type ToastType = 'success' | 'error' | 'info' | 'warning';
export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}
